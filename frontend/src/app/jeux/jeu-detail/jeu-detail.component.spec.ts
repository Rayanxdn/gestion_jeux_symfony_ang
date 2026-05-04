import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JeuDetail } from './jeu-detail.component';

describe('JeuDetail', () => {
  let component: JeuDetail;
  let fixture: ComponentFixture<JeuDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JeuDetail],
    }).compileComponents();

    fixture = TestBed.createComponent(JeuDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
