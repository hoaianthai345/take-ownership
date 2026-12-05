import { expect, test } from "@playwright/test";

test("a customer buys end to end and the order shows in admin", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/");
  await expect(page.getByTestId("product-card")).toHaveCount(10);

  // ThinkPad T14 (d02): 8.900.000 ₫, stock 6.
  await page.getByRole("link", { name: /Lenovo ThinkPad T14/ }).first().click();
  await expect(page.getByRole("heading", { name: "Lenovo ThinkPad T14" })).toBeVisible();
  await expect(page.getByText("6 in stock")).toBeVisible();
  await page.getByRole("button", { name: "Increase" }).click();
  await page.getByRole("button", { name: /Add to cart/ }).click();
  await expect(page.getByTestId("cart-count")).toHaveText("2");

  await page.getByRole("link", { name: /^Cart/ }).click();
  await expect(page.getByTestId("cart-line")).toHaveCount(1);
  await page.getByRole("button", { name: "Decrease" }).click();
  await expect(page.getByTestId("total")).toContainText("8.900.000");
  await expect(page.getByTestId("shipping")).toHaveText("Free");
  await page.getByRole("link", { name: "Checkout" }).click();

  // Empty fields are refused.
  await page.getByRole("button", { name: "Place order" }).click();
  await expect(page.getByText("Please enter your full name")).toBeVisible();

  await page.getByPlaceholder("Nguyễn Văn An").fill("Trần Thị Bình");
  await page.getByPlaceholder("0901234567").fill("0901234567");
  await page.getByPlaceholder("name@domain.com").fill("binh@example.com");
  await page.getByPlaceholder("Street, ward, district").fill("12 Lê Lợi, Quận 1");
  await page.getByRole("button", { name: "Place order" }).click();

  const code = page.getByTestId("order-code");
  await expect(code).toHaveText(/^TO-\d{6}$/);
  const orderCode = (await code.textContent())!;
  await expect(page.getByTestId("cart-count")).toHaveText("0");

  // Stock went down and the order is in admin.
  await page.goto("/san-pham/d02");
  await expect(page.getByText("5 in stock")).toBeVisible();
  await page.goto("/admin");
  await expect(page.getByTestId("order-row").first()).toContainText(orderCode);
  await expect(page.getByTestId("order-row").first()).toContainText("Trần Thị Bình");

  expect(errors).toEqual([]);
});
