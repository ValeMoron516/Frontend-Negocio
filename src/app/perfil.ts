import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="profile-page">
      <div class="profile-heading">
        <span class="profile-kicker">MI CUENTA · NEGOCIOAPP</span>
        <h1>Mi perfil</h1>
        <p>Consultá los datos y permisos de tu cuenta.</p>
      </div>

      @if (auth.usuario(); as usuario) {
        <section class="profile-card">
          <div class="profile-top">
            <div class="profile-avatar">
              {{ (usuario.nombre || 'U').charAt(0).toUpperCase() }}
            </div>
            <div>
              <h2>{{ usuario.nombre }}</h2>
              <p>{{ usuario.email }}</p>
            </div>
          </div>

          <div class="profile-details">
            <div class="profile-field">
              <span>Nombre</span>
              <strong>{{ usuario.nombre }}</strong>
            </div>
            <div class="profile-field">
              <span>Correo electrónico</span>
              <strong>{{ usuario.email }}</strong>
            </div>
            <div class="profile-field">
              <span>ID de usuario</span>
              <strong>#{{ usuario.id }}</strong>
            </div>
            <div class="profile-field">
              <span>Roles habilitados</span>
              <div class="profile-roles">
                @for (rol of auth.roles(); track rol) {
                  <span class="profile-role">{{ rol }}</span>
                }
              </div>
            </div>
          </div>

          <div class="profile-actions">
            <a routerLink="/cliente" class="profile-button"> Volver a mi cuenta </a>
          </div>
        </section>
      } @else {
        <section class="profile-card">
          <p>Necesitás iniciar sesión para consultar tu perfil.</p>
          <a routerLink="/login" class="profile-button">Iniciar sesión</a>
        </section>
      }
    </main>
  `,
  styles: [
    `
      .profile-page {
        max-width: 950px;
        margin: 0 auto;
        padding: 56px 24px 90px;
        color: #102b53;
      }
      .profile-kicker {
        color: #087eac;
        font-size: 12px;
        font-weight: 800;
        letter-spacing: 2px;
      }
      .profile-heading h1 {
        font-size: clamp(30px, 4vw, 42px);
        margin: 12px 0;
        letter-spacing: -1px;
      }
      .profile-heading p {
        color: #64748b;
        margin-bottom: 28px;
      }
      .profile-card {
        background: white;
        border: 1px solid #dae5f2;
        border-radius: 22px;
        padding: 32px;
        box-shadow: 0 12px 35px rgba(15, 35, 70, 0.07);
      }
      .profile-top {
        display: flex;
        align-items: center;
        gap: 20px;
        padding: 4px 0 28px;
        border-bottom: 1px solid #e5edf5;
      }
      .profile-avatar {
        width: 76px;
        height: 76px;
        border-radius: 22px;
        background: linear-gradient(135deg, #12376e, #2478e2);
        color: white;
        font-size: 32px;
        font-weight: 800;
        display: grid;
        place-items: center;
        flex-shrink: 0;
      }
      .profile-top h2 {
        font-size: 24px;
        margin: 0 0 6px;
      }
      .profile-top p {
        color: #64748b;
        margin: 0;
        overflow-wrap: anywhere;
      }
      .profile-details {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 26px;
        padding: 30px 0;
      }
      .profile-field {
        display: flex;
        flex-direction: column;
        gap: 8px;
        min-width: 0;
      }
      .profile-field > span {
        color: #718096;
        font-size: 13px;
        font-weight: 600;
      }
      .profile-field strong {
        overflow-wrap: anywhere;
      }
      .profile-roles {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .profile-role {
        background: #e5f9f7;
        color: #087b80;
        padding: 7px 12px;
        border-radius: 8px;
        font-size: 12px;
        font-weight: 800;
      }
      .profile-actions {
        border-top: 1px solid #e5edf5;
        padding-top: 24px;
      }
      .profile-button {
        display: inline-block;
        background: #2063df;
        color: white;
        text-decoration: none;
        padding: 13px 20px;
        border-radius: 10px;
        font-weight: 700;
      }
      .profile-button:hover {
        background: #174caf;
      }
      @media (max-width: 650px) {
        .profile-page {
          padding: 32px 16px;
        }
        .profile-card {
          padding: 22px;
        }
        .profile-details {
          grid-template-columns: 1fr;
        }
        .profile-top {
          align-items: flex-start;
        }
      }
    `,
  ],
})
export class Perfil {
  auth = inject(AuthService);
}
