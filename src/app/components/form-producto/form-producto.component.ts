import { Component, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductoService } from '../../services/producto.service';

@Component({
  selector: 'app-form-producto',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './form-producto.component.html',
  styleUrls: ['./form-producto.component.css']
})
export class FormProductoComponent implements OnInit {
  private fb = inject(FormBuilder);
  private productoService = inject(ProductoService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  modoEdicion = signal<boolean>(false);
  productoId = signal<number | null>(null);
  cargando = signal<boolean>(false);
  error = signal<string | null>(null);

  form = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    precio: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    categoria: ['', Validators.required]
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.modoEdicion.set(true);
      this.productoId.set(+id);
      this.cargarProducto(+id);
    }
  }

  cargarProducto(id: number): void {
    this.cargando.set(true);
    this.productoService.getProducto(id).subscribe({
      next: (producto) => {
        this.form.patchValue(producto);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se encontró el producto.');
        this.cargando.set(false);
      }
    });
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const datos = this.form.value as any;
    this.cargando.set(true);

    const peticion = this.modoEdicion()
      ? this.productoService.actualizarProducto(this.productoId()!, datos)
      : this.productoService.crearProducto(datos);

    peticion.subscribe({
      next: () => {
        this.router.navigate(['/productos']);
      },
      error: (err) => {
        console.error(err);
        this.error.set('Error al guardar el producto.');
        this.cargando.set(false);
      }
    });
  }

  campoInvalido(campo: string): boolean {
    const control = this.form.get(campo);
    return !!(control && control.invalid && control.touched);
  }
}
