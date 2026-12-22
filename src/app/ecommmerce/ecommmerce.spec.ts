import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideRouter } from "@angular/router";

import { Ecommmerce } from "./ecommmerce";
import { CartService } from "../panier/cart.service";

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

  it("adds a product and briefly shows the added state", () => {
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector("button") as HTMLButtonElement;

    button.click();
    fixture.detectChanges();

    expect(TestBed.inject(CartService).itemCount()).toBe(1);
    expect(button.textContent).toContain("Ajouté au panier");
  });
});
