import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { ProductoService } from '../../../core/services/producto.service';
import { CategoriaService } from '../../../core/services/categoria.service';
import { Producto } from '../../../core/models/producto.model';
import { NegocioApiService, Negocio } from '../../../core/services/negocio-api.service';
import { Categoria } from '../../../core/models/categoria.model';
import { textoDeError } from '../../../core/utils/mensaje-error';

@Component({
  standalone: true,
  selector: 'app-producto-formulario',
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="panel">
      <h2>{{ editando ? 'Editar producto' : 'Nuevo producto del negocio' }}</h2>
      <p class="error" *ngIf="error()">{{ error() }}</p>
      <form (ngSubmit)="guardar()">
        <label>
          Mi negocio *
          <select name="negocio" required [(ngModel)]="producto.negocioId" [disabled]="editando">
            <option [ngValue]="0">Seleccioná un negocio</option>
            <option *ngFor="let n of negocios()" [ngValue]="n.id">{{ n.nombre }}</option>
          </select>
        </label>
        <label>
          Nombre *
          <input
            name="nombre"
            required
            placeholder="Ej.: Pintura impermeabilizante"
            [(ngModel)]="producto.nombre"
          />
        </label>
        <label>
          Descripción
          <textarea
            name="descripcion"
            placeholder="Contá en pocas palabras de qué se trata"
            [(ngModel)]="producto.descripcion"
          ></textarea>
        </label>
        <label>
          Categoría *
          <select name="categoria" [(ngModel)]="producto.categoriaId">
            <option [ngValue]="0">Seleccioná una categoría</option>
            <option *ngFor="let c of categorias()" [ngValue]="c.id">{{ c.nombre }}</option>
          </select>
        </label>
        <label>
          Precio ($) *
          <input
            name="precio"
            type="number"
            min="0.01"
            required
            placeholder="Ej.: 1500"
            [(ngModel)]="producto.precio"
          />
        </label>
        <label>
          Stock (unidades) *
          <input
            name="stock"
            type="number"
            min="0"
            required
            placeholder="Ej.: 10"
            [(ngModel)]="producto.stock"
          />
        </label>
        <div class="account-form-actions">
          <a routerLink="/negocio/productos" class="btn btn-soft">Cancelar</a>
          <button class="btn btn-primary" [disabled]="guardando()">
            {{ guardando() ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear producto' }}
          </button>
        </div>
      </form>
    </section>
  `,
})
export class ProductoFormularioComponent implements OnInit {
  private api = inject(ProductoService);
  private cats = inject(CategoriaService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private negociosApi = inject(NegocioApiService);

  negocios = signal<Negocio[]>([]);
  editando = false;
  productoId = 0;
  categorias = signal<Categoria[]>([]);
  error = signal('');
  guardando = signal(false);
  producto: Producto = {
    negocioId: 0,
    categoriaId: 0,
    nombre: '',
    descripcion: '',
    precio: 0,
    stock: 0,
  };

  ngOnInit() {
    this.productoId = Number(this.route.snapshot.paramMap.get('id') || 0);
    this.editando = this.productoId > 0;

    this.negociosApi.misNegocios().subscribe({
      next: (ns) => {
        this.negocios.set(ns);
        const pedido = Number(this.route.snapshot.queryParamMap.get('negocio') || 0);
        if (!this.editando) {
          this.producto.negocioId = ns.find((n) => n.id === pedido)?.id || ns[0]?.id || 0;
        }
      },
      error: (e) => this.error.set('No se pudieron cargar tus negocios. ' + textoDeError(e)),
    });

    if (this.editando) {
      this.api.obtenerProducto(this.productoId).subscribe({
        next: (p) => (this.producto = p),
        error: (e) => this.error.set('No se pudo cargar el producto. ' + textoDeError(e)),
      });
    }

    this.cats.obtenerCategorias().subscribe({
      next: (c) => this.categorias.set(c),
      error: () => this.error.set('No se pudieron cargar las categorías.'),
    });
  }

  /** Muestra un aviso arriba del formulario y sube la pantalla para que se vea (útil en el celular). */
  private avisar(mensaje: string) {
    this.error.set(mensaje);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  guardar() {
    if (!this.negocios().some((n) => n.id === this.producto.negocioId)) {
      this.avisar('Seleccioná un negocio propio.');
      return;
    }
    if (!this.producto.nombre?.trim()) {
      this.avisar('Escribí el nombre del producto.');
      return;
    }
    if (!this.producto.categoriaId) {
      this.avisar('Elegí una categoría.');
      return;
    }
    if (!(this.producto.precio > 0)) {
      this.avisar('El precio tiene que ser mayor que 0.');
      return;
    }
    if (this.producto.stock < 0) {
      this.avisar('El stock no puede ser negativo.');
      return;
    }

    this.guardando.set(true);
    this.error.set('');

    const datos: Producto = {
      ...this.producto,
      nombre: this.producto.nombre.trim(),
      descripcion: (this.producto.descripcion ?? '').trim(),
    };

    const op = this.editando
      ? this.api.actualizarProducto(this.productoId, datos)
      : this.api.crearProducto(datos);

    op.subscribe({
      next: () => this.router.navigate(['/negocio/productos']),
      error: (e) => {
        this.avisar('No se pudo guardar el producto. ' + textoDeError(e));
        this.guardando.set(false);
      },
    });
  }
}