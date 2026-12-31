import { Component, computed, input } from '@angular/core';
import { encode } from 'uqr';

/** Always black on white, because many scanners cannot read inverted colors. */
@Component({
  selector: 'app-qr-code',
  template: `
    <svg [attr.viewBox]="'0 0 ' + image().size + ' ' + image().size" shape-rendering="crispEdges" role="img"
         aria-label="QR code">
      <rect width="100%" height="100%" fill="#fff" />
      <path [attr.d]="image().path" fill="#000" />
    </svg>
  `,
  styles: ':host { display: block; max-width: 260px; margin: 0 auto; }',
})
export class QrCodeComponent {
  readonly text = input.required<string>();

  readonly image = computed(() => {
    const { data, size } = encode(this.text(), { border: 4 });
    const path = data.flatMap((row, y) => row.map((black, x) => (black ? `M${x} ${y}h1v1h-1z` : ''))).join('');
    return { size, path };
  });
}
