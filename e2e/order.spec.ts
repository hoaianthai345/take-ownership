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
  await expect(page.getByText("Còn 6 máy")).toBeVisible();
  await page.getByRole("button", { name: "Tăng" }).click();
  await page.getByRole("button", { name: /Thêm vào giỏ/ }).click();
  await expect(page.getByTestId("cart-count")).toHaveText("2");

  await page.getByRole("link", { name: /Giỏ hàng/ }).click();
  await expect(page.getByTestId("cart-line")).toHaveCount(1);
  await page.getByRole("button", { name: "Giảm" }).click();
  await expect(page.getByTestId("total")).toContainText("8.900.000");
  await expect(page.getByTestId("shipping")).toHaveText("Miễn phí");
  await page.getByRole("link", { name: "Đặt hàng" }).click();

  // Empty fields are refused.
  await page.getByRole("button", { name: "Đặt hàng" }).click();
  await expect(page.getByText("Vui lòng nhập họ và tên")).toBeVisible();

  await page.getByPlaceholder("Nguyễn Văn An").fill("Trần Thị Bình");
  await page.getByPlaceholder("0901234567").fill("0901234567");
  await page.getByPlaceholder("ten@domain.com").fill("binh@example.com");
  await page.getByPlaceholder("Số nhà, đường, phường, quận").fill("12 Lê Lợi, Quận 1");
  await page.getByRole("button", { name: "Đặt hàng" }).click();

  const code = page.getByTestId("order-code");
  await expect(code).toHaveText(/^TO-\d{6}$/);
  const orderCode = (await code.textContent())!;
  await expect(page.getByTestId("cart-count")).toHaveText("0");

  // Stock went down and the order is in admin.
  await page.goto("/san-pham/d02");
  await expect(page.getByText("Còn 5 máy")).toBeVisible();
  await page.goto("/admin");
  await expect(page.getByTestId("order-row").first()).toContainText(orderCode);
  await expect(page.getByTestId("order-row").first()).toContainText("Trần Thị Bình");

  expect(errors).toEqual([]);
});
