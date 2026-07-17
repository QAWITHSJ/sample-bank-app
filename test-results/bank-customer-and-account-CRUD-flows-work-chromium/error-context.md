# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: bank.spec.ts >> customer and account CRUD flows work
- Location: tests\bank.spec.ts:3:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Customer registered successfully')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for getByText('Customer registered successfully')

```

```yaml
- banner:
  - paragraph: Playwright training app
  - heading "Sample Bank CRM" [level=1]
  - paragraph: Manage customers and accounts with local JSON storage.
- heading "Customer registration" [level=2]
- text: Customer name
- textbox "Customer name":
  - /placeholder: Asha Rao
  - text: Asha Rao
- text: Email
- textbox "Email":
  - /placeholder: asha@example.com
  - text: asha@example.com
- text: Phone
- textbox "Phone":
  - /placeholder: "9876543210"
  - text: "9876543210"
- text: Address
- textbox "Address":
  - /placeholder: 12, Main Road, Bengaluru
  - text: 12, Main Road, Bengaluru
- button "Register customer"
- heading "Account management" [level=2]
- text: Customer
- combobox "Customer":
  - option "Select a customer" [disabled] [selected]
- text: Account number
- textbox "Account number":
  - /placeholder: SB-1001
- text: Account type
- combobox "Account type":
  - option "Checking" [selected]
  - option "Savings"
  - option "Credit"
- text: Initial balance
- spinbutton "Initial balance": "0"
- button "Create account"
- heading "Customers and accounts" [level=2]
- text: No customers yet. Add one to start.
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test('customer and account CRUD flows work', async ({ page }) => {
  4  |   await page.goto('/');
  5  |   await expect(page.getByRole('heading', { name: 'Sample Bank CRM' })).toBeVisible();
  6  | 
  7  |   await page.getByPlaceholder('Asha Rao').fill('Asha Rao');
  8  |   await page.getByPlaceholder('asha@example.com').fill('asha@example.com');
  9  |   await page.getByPlaceholder('9876543210').fill('9876543210');
  10 |   await page.getByPlaceholder('12, Main Road, Bengaluru').fill('12, Main Road, Bengaluru');
  11 |   await page.getByRole('button', { name: 'Register customer' }).click();
  12 | 
> 13 |   await expect(page.getByText('Customer registered successfully')).toBeVisible();
     |                                                                    ^ Error: expect(locator).toBeVisible() failed
  14 | 
  15 |   await page.getByLabel('Customer').selectOption({ label: 'Asha Rao' });
  16 |   await page.getByPlaceholder('SB-1001').fill('SB-1001');
  17 |   await page.getByRole('button', { name: 'Create account' }).click();
  18 | 
  19 |   await expect(page.getByText('Account created successfully')).toBeVisible();
  20 |   await expect(page.getByText('SB-1001')).toBeVisible();
  21 | });
  22 | 
```