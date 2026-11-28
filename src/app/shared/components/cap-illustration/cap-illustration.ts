import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Ilustración vectorial de una gorra. Se usa como espacio de reemplazo
 * hasta que existan las fotografías oficiales (`Product.image`).
 */
@Component({
  selector: 'app-cap-illustration',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      viewBox="0 0 300 180"
      class="h-auto w-full"
      role="img"
      [attr.aria-label]="label()"
      xmlns="http://www.w3.org/2000/svg"
    >
      <ellipse cx="150" cy="166" rx="112" ry="7" fill="#000" opacity=".28" />
      <!-- Corona -->
      <path
        d="M38 124C36 62 88 22 148 22c52 0 88 38 92 102z"
        [attr.fill]="body()"
      />
      <!-- Sombra lateral -->
      <path d="M180 26c34 14 56 48 60 98h-52C190 92 188 56 180 26z" fill="#000" opacity=".14" />
      <!-- Costuras -->
      <path d="M148 22c-12 34-14 66-10 102" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="2" />
      <path d="M92 36c10 26 14 56 12 88" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="2" />
      <!-- Botón -->
      <circle cx="148" cy="22" r="6" [attr.fill]="brim()" />
      <!-- Banda y snap trasero -->
      <path d="M38 124h202v8H38z" fill="#000" opacity=".25" />
      <rect x="32" y="112" width="14" height="16" rx="3" [attr.fill]="brim()" />
      <!-- Logo -->
      <text
        x="190"
        y="88"
        text-anchor="middle"
        font-family="Anton, Impact, sans-serif"
        font-size="26"
        letter-spacing="1"
        [attr.fill]="accent()"
        transform="rotate(-4 190 88)"
      >
        CU
      </text>
      <!-- Visera -->
      @if (flat()) {
        <path d="M226 118h60c6 0 8 4 6 9l-4 12h-66z" [attr.fill]="brim()" />
        <path d="M222 126h66" stroke="#000" stroke-opacity=".25" stroke-width="2" />
      } @else {
        <path
          d="M224 114c32-2 58 8 70 26-24 10-56 8-76-6z"
          [attr.fill]="brim()"
        />
        <path d="M222 122c26 0 46 6 60 16" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2" />
      }
    </svg>
  `,
  host: { class: 'block' },
})
export class CapIllustration {
  readonly body = input('#1b1b1e');
  readonly brim = input('#0c0c0d');
  readonly accent = input('#ff4d1f');
  readonly flat = input(false);
  readonly label = input('Gorra CerlinUrban');
}
