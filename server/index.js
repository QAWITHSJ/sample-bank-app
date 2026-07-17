import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const port = 3001;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, 'data');
const customersFile = path.join(dataDir, 'customers.json');
const accountsFile = path.join(dataDir, 'accounts.json');

app.use(cors());
app.use(express.json());

function readJson(filePath, fallback) {
  if (!fs.existsSync(filePath)) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(fallback, null, 2));
  }

  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

app.get('/api/customers', (req, res) => {
  const customers = readJson(customersFile, []);
  res.json(customers);
});

app.post('/api/customers', (req, res) => {
  const customers = readJson(customersFile, []);
  const customer = {
    id: `cust-${Date.now()}`,
    ...req.body,
  };
  customers.push(customer);
  writeJson(customersFile, customers);
  res.status(201).json(customer);
});

app.put('/api/customers/:id', (req, res) => {
  const customers = readJson(customersFile, []);
  const index = customers.findIndex((customer) => customer.id === req.params.id);
  if (index === -1) {
    return res.status(404).send('Customer not found');
  }

  customers[index] = { ...customers[index], ...req.body };
  writeJson(customersFile, customers);
  res.json(customers[index]);
});

app.delete('/api/customers/:id', (req, res) => {
  const customers = readJson(customersFile, []);
  const accounts = readJson(accountsFile, []);
  const remainingCustomers = customers.filter((customer) => customer.id !== req.params.id);
  const remainingAccounts = accounts.filter((account) => account.customerId !== req.params.id);

  if (remainingCustomers.length === customers.length) {
    return res.status(404).send('Customer not found');
  }

  writeJson(customersFile, remainingCustomers);
  writeJson(accountsFile, remainingAccounts);
  res.status(204).send();
});

app.get('/api/accounts', (req, res) => {
  const accounts = readJson(accountsFile, []);
  res.json(accounts);
});

app.post('/api/accounts', (req, res) => {
  const accounts = readJson(accountsFile, []);
  const customers = readJson(customersFile, []);
  const customerExists = customers.some((customer) => customer.id === req.body.customerId);

  if (!customerExists) {
    return res.status(400).send('Customer not found');
  }

  const account = {
    id: `acct-${Date.now()}`,
    ...req.body,
  };
  accounts.push(account);
  writeJson(accountsFile, accounts);
  res.status(201).json(account);
});

app.put('/api/accounts/:id', (req, res) => {
  const accounts = readJson(accountsFile, []);
  const customers = readJson(customersFile, []);
  const index = accounts.findIndex((account) => account.id === req.params.id);
  if (index === -1) {
    return res.status(404).send('Account not found');
  }

  const customerExists = customers.some((customer) => customer.id === req.body.customerId);
  if (!customerExists) {
    return res.status(400).send('Customer not found');
  }

  accounts[index] = { ...accounts[index], ...req.body };
  writeJson(accountsFile, accounts);
  res.json(accounts[index]);
});

app.delete('/api/accounts/:id', (req, res) => {
  const accounts = readJson(accountsFile, []);
  const remainingAccounts = accounts.filter((account) => account.id !== req.params.id);

  if (remainingAccounts.length === accounts.length) {
    return res.status(404).send('Account not found');
  }

  writeJson(accountsFile, remainingAccounts);
  res.status(204).send();
});

app.listen(port, () => {
  console.log(`Sample bank API running on http://localhost:${port}`);
});
