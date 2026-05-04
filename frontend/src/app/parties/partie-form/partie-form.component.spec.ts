import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PartieForm } from './partie-form.component';

describe('PartieForm', () => {
  let component: PartieForm;
  let fixture: ComponentFixture<PartieForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PartieForm],
    }).compileComponents();

    fixture = TestBed.createComponent(PartieForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
