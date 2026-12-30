import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmationModalComponent } from 'src/app/components/confirmation-modal/confirmation-modal.component';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { SharedFocus } from 'src/editor/shell/pop-out/shared-focus';

describe('ConfirmationModalComponent', () => {
  let fixture: ComponentFixture<ConfirmationModalComponent>;
  let service: ConfirmationService;
  let frame: HTMLIFrameElement;
  let stop: () => void;

  const page = () => frame.contentWindow!;
  const ask = () => { const answer = service.confirmDiscard('Lose it?'); fixture.detectChanges(); return answer; };
  const button = (root: ParentNode, kind: string) => root.querySelector<HTMLButtonElement>(`app-confirmation-modal .btn-${kind}, .modal-container .btn-${kind}`);

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [ConfirmationModalComponent] });
    service = TestBed.inject(ConfirmationService);
    fixture = TestBed.createComponent(ConfirmationModalComponent);
    fixture.detectChanges();
    // An iframe stands for the browser window: a page of its own, too.
    frame = document.body.appendChild(document.createElement('iframe'));
    stop = SharedFocus.with(page());
  });

  afterEach(() => {
    stop();
    fixture.destroy();
    frame.remove();
  });

  it('asks in this page and answers', async () => {
    const yes = ask();
    button(document, 'confirm')!.click();
    expect(await yes).toBeTrue();
    const no = ask();
    button(document, 'cancel')!.click();
    expect(await no).toBeFalse();
  });

  it('asks in the browser window in use, and comes back', async () => {
    const parent = fixture.nativeElement.parentNode;
    spyOn(page().document, 'hasFocus').and.returnValue(true);
    const answer = ask();
    expect(button(document, 'confirm')).toBeNull();
    button(page().document, 'confirm')!.click();
    expect(await answer).toBeTrue();
    expect(fixture.nativeElement.parentNode).toBe(parent);
  });

  it('takes the browser window closing as a no', async () => {
    spyOn(page().document, 'hasFocus').and.returnValue(true);
    const answer = ask();
    page().dispatchEvent(new Event('pagehide'));
    expect(await answer).toBeFalse();
    expect(fixture.nativeElement.ownerDocument).toBe(document);
  });
});
