import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideRouter } from "@angular/router";

import { Ecommmerce } from "./ecommmerce";

describe("Ecommmerce", () => {
  let component: Ecommmerce;
  let fixture: ComponentFixture<Ecommmerce>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Ecommmerce],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Ecommmerce);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
