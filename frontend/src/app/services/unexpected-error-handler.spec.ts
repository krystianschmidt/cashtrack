import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';

import { UnexpectedErrorHandler } from './unexpected-error-handler';

describe('UnexpectedErrorHandler', () => {
  it('should not report failed requests', () => {
    const log = vi.spyOn(console, 'error').mockReturnValue();
    const handler = TestBed.inject(UnexpectedErrorHandler);

    handler.handleError(new HttpErrorResponse({ status: 409 }));
    expect(log).not.toHaveBeenCalled();
    handler.handleError(new Error('A mistake in the code'));
    expect(log).toHaveBeenCalledOnce();
  });
});
