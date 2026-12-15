import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { ProductoService } from '../../../core/services/producto.service';
import { CategoriaService } from '../../../core/services/categoria.service';
import { Producto } from '../../../core/models/producto.model';
import { NegocioApiService, Negocio } from '../../../core/services/negocio-api.service';
import { Categoria } from '../../../core/models/categoria.model';
import { textoDeError } from '../../../core/utils/mensaje-error';
import { ProductoImagenesService } from '../../../shared/producto-imagenes.service';
import { IMAGEN_PRODUCTO_FALLBACK } from '../../../shared/producto-imagen';

@Component({
  standalone: true,
  selector: 'app-producto-formulario',
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="panel">
      <h2>{{ editando ? 'Editar producto' : 'Nuevo producto del negocio' }}</h2>
      <p class="error" *ngIf="error()">{{ error() }}</p>
      <p class="error" *ngIf="!editando && !negocioHabilitado()" role="alert">Tu negocio está deshabilitado. No podés crear productos hasta que un administrador lo vuelva a habilitar.</p>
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

        <section class="imagenes-producto-form">
          <div class="imagenes-producto-heading">
            <div>
              <h3>Fotografías del producto</h3>
              <p>Podés cargar hasta 10 imágenes JPG, PNG o WebP. Máximo 8 MB por imagen y 30 MB en total.</p>
            </div>
            <span class="imagenes-contador">{{ imagenesExistentes().length + imagenesSeleccionadas().length }}/10</span>
          </div>

          <div class="imagenes-grid" *ngIf="imagenesExistentes().length">
            <div class="imagen-preview" *ngFor="let imagen of imagenesExistentes(); let i = index">
              <img [src]="imagen.url" [alt]="'Imagen actual ' + (i + 1)" (error)="imagenFallida($event)" />
              <button
                type="button"
                class="quitar-imagen"
                *ngIf="editando"
                (click)="eliminarImagenExistente(imagen)"
                [disabled]="guardando() || actualizandoGaleria()"
                aria-label="Eliminar imagen existente"
                title="Eliminar imagen"
              >×</button>
              <span class="portada-badge" *ngIf="i === 0">★ Portada actual</span>
              <button
                type="button"
                class="marcar-portada"
                *ngIf="editando && i !== 0"
                (click)="establecerPortadaExistente(imagen)"
                [disabled]="guardando() || actualizandoGaleria()"
              >Hacer portada</button>
              <span>{{ imagen.nombre }}</span>
            </div>
          </div>

          <label class="selector-imagenes">
            <span>＋ Seleccionar fotografías</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple (change)="seleccionarImagenes($event)" [disabled]="guardando() || actualizandoGaleria()" />
          </label>
          <p class="ayuda-imagenes">{{ editando ? 'Podés eliminar imágenes anteriores o elegir otra portada. Las fotos nuevas se agregan al guardar.' : 'La primera imagen seleccionada quedará como portada del producto.' }}</p>

          <div class="imagenes-grid" *ngIf="imagenesSeleccionadas().length">
            <div class="imagen-preview imagen-preview-nueva" *ngFor="let imagen of imagenesSeleccionadas(); let i = index">
              <img [src]="imagen.preview" [alt]="imagen.file.name" />
              <button type="button" class="quitar-imagen" (click)="quitarImagen(i)" [disabled]="guardando() || actualizandoGaleria()" aria-label="Quitar imagen" title="Quitar imagen">×</button>
              <span class="portada-badge" *ngIf="esPortadaNueva(imagen, i)">★ Nueva portada</span>
              <button
                type="button"
                class="marcar-portada"
                *ngIf="editando && !esPortadaNueva(imagen, i)"
                (click)="seleccionarNuevaPortada(imagen)"
                [disabled]="guardando() || actualizandoGaleria()"
              >Usar como portada</button>
              <span>{{ imagen.file.name }}</span>
            </div>
          </div>
          <p class="ayuda-imagenes" *ngIf="actualizandoGaleria()">Actualizando la galería…</p>
          <p class="error" *ngIf="errorImagenes()">{{ errorImagenes() }}</p>
        </section>

        <div class="account-form-actions">
          <a routerLink="/negocio/productos" class="btn btn-soft">Cancelar</a>
          <button class="btn btn-primary" [disabled]="guardando() || (!editando && !negocioHabilitado())">
            {{ guardando() ? 'Guardando…' : productoGuardado() ? 'Reintentar carga de imágenes' : editando ? 'Guardar cambios' : 'Crear producto' }}
          </button>
        </div>
      </form>
    </section>
  `,
})
export class ProductoFormularioComponent implements OnInit, OnDestroy {
  private api = inject(ProductoService);
  private cats = inject(CategoriaService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private negociosApi = inject(NegocioApiService);
  private imagenesApi = inject(ProductoImagenesService);

  negocios = signal<Negocio[]>([]);
  editando = false;
  productoId = 0;
  categorias = signal<Categoria[]>([]);
  error = signal('');
  guardando = signal(false);
  actualizandoGaleria = signal(false);
  imagenesExistentes = signal<Array<{ url: string; nombre: string }>>([]);
  imagenesSeleccionadas = signal<Array<{ file: File; preview: string }>>([]);
  errorImagenes = signal('');
  productoGuardado = signal(false);
  portadaNuevaPreview = signal<string | null>(null);
  portadaPendienteNombre = signal<string | null>(null);
  private productoGuardadoId: number | null = null;
  private readonly fallbackImagen = IMAGEN_PRODUCTO_FALLBACK;
  producto: Producto = {
    negocioId: 0,
    categoriaId: 0,
    nombre: '',
    descripcion: '',
    precio: 0,
    stock: 0,
  };

  negocioHabilitado(): boolean {
    return this.negocios().find((negocio) => negocio.id === this.producto.negocioId)?.habilitado !== false;
  }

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
        next: (p) => {
          this.producto = p;
          this.productoGuardadoId = p.id ?? this.productoId;
          this.cargarImagenesExistentes();
        },
        error: (e) => this.error.set('No se pudo cargar el producto. ' + textoDeError(e)),
      });
    }

    this.cats.obtenerCategorias().subscribe({
      next: (c) => this.categorias.set(c.filter(cat => !cat.nombre.trim().toUpperCase().includes('E2E'))),
      error: () => this.error.set('No se pudieron cargar las categorías.'),
    });
  }

  ngOnDestroy(): void {
    this.liberarPrevisualizaciones();
  }

  seleccionarImagenes(event: Event): void {
    const input = event.target as HTMLInputElement;
    const archivos = Array.from(input.files ?? []);
    input.value = '';
    this.errorImagenes.set('');

    const total = this.imagenesExistentes().length + this.imagenesSeleccionadas().length + archivos.length;
    if (total > 10) {
      this.errorImagenes.set('Cada producto puede tener como máximo 10 imágenes.');
      return;
    }

    const bytesYaSeleccionados = this.imagenesSeleccionadas().reduce((total, item) => total + item.file.size, 0);
    const bytesNuevos = archivos.reduce((total, file) => total + file.size, 0);
    if (bytesYaSeleccionados + bytesNuevos > 30 * 1024 * 1024) {
      this.errorImagenes.set('La carga completa no puede superar los 30 MB.');
      return;
    }

    const validos = archivos.filter((file) => {
      const permitido = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type);
      if (!permitido) this.errorImagenes.set('Solo se admiten imágenes JPG, PNG o WebP.');
      if (file.size > 8 * 1024 * 1024) this.errorImagenes.set('Cada imagen puede pesar como máximo 8 MB.');
      return permitido && file.size > 0 && file.size <= 8 * 1024 * 1024;
    });
    const nuevas = validos.map((file) => ({ file, preview: URL.createObjectURL(file) }));
    this.imagenesSeleccionadas.update((actuales) => [...actuales, ...nuevas]);
  }

  quitarImagen(indice: number): void {
    const actuales = this.imagenesSeleccionadas();
    const removida = actuales[indice];
    if (removida) URL.revokeObjectURL(removida.preview);
    this.imagenesSeleccionadas.set(actuales.filter((_, i) => i !== indice));
    if (removida?.preview === this.portadaNuevaPreview()) this.portadaNuevaPreview.set(null);
    this.errorImagenes.set('');
  }

  esPortadaNueva(imagen: { file: File; preview: string }, indice: number): boolean {
    const seleccionada = this.portadaNuevaPreview();
    if (seleccionada) return seleccionada === imagen.preview;
    return this.imagenesExistentes().length === 0 && indice === 0;
  }

  seleccionarNuevaPortada(imagen: { file: File; preview: string }): void {
    this.portadaNuevaPreview.set(imagen.preview);
    this.portadaPendienteNombre.set(null);
  }

  eliminarImagenExistente(imagen: { url: string; nombre: string }): void {
    const id = this.productoGuardadoId ?? this.productoId;
    if (!id || !this.editando || this.actualizandoGaleria() || this.guardando()) return;
    if (!window.confirm('¿Querés eliminar esta imagen del producto?')) return;

    this.actualizandoGaleria.set(true);
    this.errorImagenes.set('');
    this.api.eliminarImagen(id, imagen.nombre).subscribe({
      next: (nombres) => {
        this.aplicarOrdenManifiesto(nombres);
        this.imagenesApi.invalidarCache(this.producto.imagenUrl || `img/productos/${id}`);
        if (this.portadaPendienteNombre() === imagen.nombre) this.portadaPendienteNombre.set(null);
        this.actualizandoGaleria.set(false);
      },
      error: (e) => {
        this.errorImagenes.set('No se pudo eliminar la imagen. ' + textoDeError(e));
        this.actualizandoGaleria.set(false);
      },
    });
  }

  establecerPortadaExistente(imagen: { url: string; nombre: string }): void {
    const id = this.productoGuardadoId ?? this.productoId;
    if (!id || !this.editando || this.actualizandoGaleria() || this.guardando()) return;

    this.actualizandoGaleria.set(true);
    this.errorImagenes.set('');
    this.api.establecerPortada(id, imagen.nombre).subscribe({
      next: (nombres) => {
        this.aplicarOrdenManifiesto(nombres);
        this.portadaNuevaPreview.set(null);
        this.portadaPendienteNombre.set(null);
        this.imagenesApi.invalidarCache(this.producto.imagenUrl || `img/productos/${id}`);
        this.actualizandoGaleria.set(false);
      },
      error: (e) => {
        this.errorImagenes.set('No se pudo cambiar la portada. ' + textoDeError(e));
        this.actualizandoGaleria.set(false);
      },
    });
  }

  private cargarImagenesExistentes(): void {
    const ruta = this.producto.imagenUrl || `img/productos/${this.productoId}`;
    this.imagenesApi.obtenerImagenes(ruta).subscribe((imagenes) => {
      this.imagenesExistentes.set(
        imagenes
          .filter((url) => url !== this.fallbackImagen)
          .map((url) => ({ url, nombre: this.nombreDesdeUrl(url) })),
      );
    });
  }

  private aplicarOrdenManifiesto(nombres: string[]): void {
    const actuales = new Map<string, { url: string; nombre: string }>();
    for (const imagen of this.imagenesExistentes()) actuales.set(imagen.nombre, imagen);
    this.imagenesExistentes.set(
      nombres
        .map((nombre) => actuales.get(nombre))
        .filter((imagen): imagen is { url: string; nombre: string } => imagen !== undefined),
    );
  }

  private nombreDesdeUrl(url: string): string {
    const parte = url.split(/[?#]/, 1)[0].split('/').pop() || '';
    try {
      return decodeURIComponent(parte);
    } catch {
      return parte;
    }
  }

  imagenFallida(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (!img.src.endsWith(this.fallbackImagen)) img.src = this.fallbackImagen;
  }

  private liberarPrevisualizaciones(): void {
    for (const imagen of this.imagenesSeleccionadas()) URL.revokeObjectURL(imagen.preview);
  }

  private avisar(mensaje: string) {
    this.error.set(mensaje);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  guardar() {
    if (!this.editando && !this.negocioHabilitado()) {
      this.avisar('Tu negocio está deshabilitado. No podés crear productos hasta que un administrador lo vuelva a habilitar.');
      return;
    }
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

    // Si el producto ya se guardó y falló la carga de fotos, reintentar solo las imágenes.
    if (this.productoGuardado() && this.productoGuardadoId) {
      this.subirImagenesPendientes(this.productoGuardadoId);
      return;
    }

    const op = this.editando
      ? this.api.actualizarProducto(this.productoId, datos)
      : this.api.crearProducto(datos);

    op.subscribe({
      next: (respuesta) => {
        const id = respuesta.id ?? (this.editando ? this.productoId : undefined);
        if (!id) {
          this.avisar('El backend guardó el producto, pero no devolvió su identificador.');
          this.guardando.set(false);
          return;
        }
        this.productoGuardadoId = id;
        this.productoGuardado.set(true);
        this.subirImagenesPendientes(id, respuesta.imagenUrl);
      },
      error: (e) => {
        this.avisar('No se pudo guardar el producto. ' + textoDeError(e));
        this.guardando.set(false);
      },
    });
  }

  private subirImagenesPendientes(id: number, imagenUrl?: string | null): void {
    const seleccionadas = this.imagenesSeleccionadas();
    const archivos = seleccionadas.map((item) => item.file);
    if (!archivos.length) {
      if (this.portadaPendienteNombre()) {
        this.guardarPortadaPendiente(id, imagenUrl);
      } else {
        this.router.navigate(['/negocio/productos']);
      }
      return;
    }

    const indicePortadaNueva = seleccionadas.findIndex((item) => item.preview === this.portadaNuevaPreview());
    this.guardando.set(true);
    this.errorImagenes.set('');
    this.api.subirImagenes(id, archivos).subscribe({
      next: (nombres) => {
        this.imagenesApi.invalidarCache(imagenUrl || this.producto.imagenUrl || `img/productos/${id}`);
        this.liberarPrevisualizaciones();
        this.imagenesSeleccionadas.set([]);
        this.portadaNuevaPreview.set(null);

        if (indicePortadaNueva >= 0) {
          const indiceEnManifiesto = nombres.length - archivos.length + indicePortadaNueva;
          const nombrePortada = nombres[indiceEnManifiesto];
          if (nombrePortada) {
            this.portadaPendienteNombre.set(nombrePortada);
            this.guardarPortadaPendiente(id, imagenUrl);
            return;
          }
        }
        this.router.navigate(['/negocio/productos']);
      },
      error: (e) => {
        this.errorImagenes.set('El producto ya fue guardado, pero no se pudieron subir las imágenes. ' + textoDeError(e) + ' Podés reintentar sin crear el producto nuevamente.');
        this.guardando.set(false);
      },
    });
  }

  private guardarPortadaPendiente(id: number, imagenUrl?: string | null): void {
    const nombre = this.portadaPendienteNombre();
    if (!nombre) {
      this.router.navigate(['/negocio/productos']);
      return;
    }

    this.guardando.set(true);
    this.api.establecerPortada(id, nombre).subscribe({
      next: () => {
        this.portadaPendienteNombre.set(null);
        this.imagenesApi.invalidarCache(imagenUrl || this.producto.imagenUrl || `img/productos/${id}`);
        this.router.navigate(['/negocio/productos']);
      },
      error: (e) => {
        this.errorImagenes.set('Las imágenes se subieron, pero no se pudo cambiar la portada. ' + textoDeError(e) + ' Podés guardar nuevamente para reintentar.');
        this.guardando.set(false);
      },
    });
  }

}