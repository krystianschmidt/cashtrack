import { TestBed } from '@angular/core/testing';
import { renderSVG } from 'uqr';

import { QrCodeComponent } from './qr-code.component';

describe('QrCodeComponent', () => {
  it('should draw the same squares as the library', () => {
    TestBed.configureTestingModule({ declarations: [QrCodeComponent] });
    const fixture = TestBed.createComponent(QrCodeComponent);
    const text = 'otpauth://totp/cashtrack:jane?secret=ABCDEFGH&issuer=cashtrack';
    fixture.componentRef.setInput('text', text);
    fixture.detectChanges();

    const expected = renderSVG(text, { border: 4, pixelSize: 1 });
    const svg: SVGElement = fixture.nativeElement.querySelector('svg');
    expect(expected).toContain(`viewBox="${svg.getAttribute('viewBox')}"`);
    expect(expected).toContain(`d="${svg.querySelector('path')!.getAttribute('d')!.replace(/ /g, ',')}"`);
  });
});
