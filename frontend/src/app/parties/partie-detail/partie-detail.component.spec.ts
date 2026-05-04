import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PartieDetail } from './partie-detail.component';

describe('PartieDetail', () => {
  let component: PartieDetail;
  let fixture: ComponentFixture<PartieDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PartieDetail],
    }).compileComponents();

    fixture = TestBed.createComponent(PartieDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
