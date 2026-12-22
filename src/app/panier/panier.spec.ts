import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideRouter } from "@angular/router";

import { Panier } from "./panier";

describe("Panier", () => {
  let component: Panier;
  let fixture: ComponentFixture<Panier>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Panier],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Panier);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
