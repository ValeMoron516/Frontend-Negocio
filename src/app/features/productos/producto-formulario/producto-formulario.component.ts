import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { ProductoService } from '../../../core/services/producto.service';
import { CategoriaService } from '../../../core/services/categoria.service';
import { Producto } from '../../../core/models/producto.model';
import { NegocioApiService, Negocio } from '../../../core/services/negocio-api.service';
import { Categoria } from '../../../core/models/categoria.model';
@Component({
  standalone: true,
  selector: 'app-producto-formulario',
  imports: [CommonModule, FormsModule, RouterLink],
  template: `<section class="panel">
    <h2>{{ editando ? 'Editar producto' : 'Nuevo producto del negocio' }}</h2>
    <p class="error" *ngIf="error()">{{ error() }}</p>
    <form (ngSubmit)="guardar()">
      <label
        >Mi negocio<select
          name="negocio"
          required
          [(ngModel)]="producto.negocioId"
          [disabled]="editando"
        >
          <option [ngValue]="0">Seleccioná un negocio</option>
          <option *ngFor="let n of negocios()" [ngValue]="n.id">{{ n.nombre }}</option>
        </select></label
      ><label>Nombre<input name="nombre" required [(ngModel)]="producto.nombre" /></label
      ><label
        >Descripción<textarea
          name="descripcion"
          [(ngModel)]="producto.descripcion"
        ></textarea></label
      ><label
        >Categoría<select name="categoria" [(ngModel)]="producto.categoriaId">
          <option *ngFor="let c of categorias()" [ngValue]="c.id">{{ c.nombre }}</option>
        </select></label
      ><label
        >Precio<input
          name="precio"
          type="number"
          min="0.01"
          required
          [(ngModel)]="producto.precio" /></label
      ><label
        >Stock<input
          name="stock"
          type="number"
          min="0"
          required
          [(ngModel)]="producto.stock" /></label
      ><button
        class="btn btn-primary"
        [disabled]="guardando() || !producto.negocioId || !producto.categoriaId"
      >
        {{ guardando() ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear producto' }}</button
      ><a routerLink="/negocio/productos" class="btn btn-soft">Cancelar</a>
    </form>
  </section>`,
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
        if (!this.editando)
          this.producto.negocioId = ns.find((n) => n.id === pedido)?.id || ns[0]?.id || 0;
      },
      error: (e) => this.error.set('No se pudieron cargar tus negocios (HTTP ' + e.status + ').'),
    });
    if (this.editando) {
      this.api
        .obtenerProducto(this.productoId)
        .subscribe({
          next: (p) => (this.producto = p),
          error: (e) => this.error.set('No se pudo cargar el producto (' + e.status + ')'),
        });
    }
    this.cats.obtenerCategorias().subscribe({
      next: (c) => {
        this.categorias.set(c);
        if (c.length && !this.editando) this.producto.categoriaId = c[0].id;
      },
      error: () => this.error.set('No se pudieron cargar las categorías'),
    });
  }
  guardar() {
    if (!this.negocios().some((n) => n.id === this.producto.negocioId)) {
      this.error.set('Seleccioná un negocio propio.');
      return;
    }
    this.guardando.set(true);
    this.error.set('');
    const op = this.editando
      ? this.api.actualizarProducto(this.productoId, this.producto)
      : this.api.crearProducto(this.producto);
    op.subscribe({
      next: () => this.router.navigate(['/negocio/productos']),
      error: (e) => {
        this.error.set('No se pudo guardar el producto (' + e.status + ')');
        this.guardando.set(false);
      },
    });
  }
}
