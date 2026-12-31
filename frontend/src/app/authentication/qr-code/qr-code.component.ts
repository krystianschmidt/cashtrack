import { Component, Input } from '@angular/core';
import { encode } from 'uqr';

/** Always black on white, because many scanners cannot read inverted colors. */
@Component({
  selector: 'qr-code',
  template: `
    <svg [attr.viewBox]="'0 0 ' + size + ' ' + size" shape-rendering="crispEdges" role="img" aria-label="QR code">
      <rect width="100%" height="100%" fill="#fff" />
      <path [attr.d]="path" fill="#000" />
    </svg>
  `,
  styles: [':host { display: block; max-width: 260px; margin: 0 auto; }'],
})
export class QrCodeComponent {
  size = 0;
  path = '';

  @Input({ required: true }) set text(text: string) {
    const { data, size } = encode(text, { border: 4 });
    this.size = size;
    this.path = data
      .flatMap((row, y) => row.map((black, x) => (black ? `M${x} ${y}h1v1h-1z` : '')))
      .join('');
  }
}
