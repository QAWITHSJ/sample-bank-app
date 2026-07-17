<template>
  <div class="app-shell">
    <header class="hero">
      <div>
        <p class="eyebrow">Playwright training app</p>
        <h1>Sample Bank CRM</h1>
        <p class="subtitle">Manage customers and accounts with local JSON storage.</p>
      </div>
    </header>

    <div class="grid">
      <section class="card">
        <h2>Customer registration</h2>
        <form @submit.prevent="saveCustomer">
          <label>
            Customer name
            <input v-model="customerForm.name" required placeholder="Asha Rao" />
          </label>
          <label>
            Email
            <input v-model="customerForm.email" type="email" required placeholder="asha@example.com" />
          </label>
          <label>
            Phone
            <input v-model="customerForm.phone" required placeholder="9876543210" />
          </label>
          <label>
            Address
            <textarea v-model="customerForm.address" rows="3" required placeholder="12, Main Road, Bengaluru" />
          </label>
          <div class="actions">
            <button type="submit">{{ isEditingCustomer ? 'Update customer' : 'Register customer' }}</button>
            <button v-if="isEditingCustomer" type="button" class="secondary" @click="resetCustomerForm">
              Cancel
            </button>
          </div>
        </form>
      </section>

      <section class="card">
        <h2>Account management</h2>
        <form @submit.prevent="saveAccount">
          <label>
            Customer
            <select v-model="accountForm.customerId" required>
              <option value="" disabled>Select a customer</option>
              <option v-for="customer in customers" :key="customer.id" :value="customer.id">
                {{ customer.name }}
              </option>
            </select>
          </label>
          <label>
            Account number
            <input v-model="accountForm.accountNumber" required placeholder="SB-1001" />
          </label>
          <label>
            Account type
            <select v-model="accountForm.type" required>
              <option v-for="type in accountTypes" :key="type" :value="type">{{ type }}</option>
            </select>
          </label>
          <label>
            Initial balance
            <input v-model="accountForm.balance" type="number" min="0" required />
          </label>
          <div class="actions">
            <button type="submit">{{ isEditingAccount ? 'Update account' : 'Create account' }}</button>
            <button v-if="isEditingAccount" type="button" class="secondary" @click="resetAccountForm">
              Cancel
            </button>
          </div>
        </form>
      </section>
    </div>

    <section class="card">
      <h2>Customers and accounts</h2>
      <p v-if="message" class="message" role="status" aria-live="polite">{{ message }}</p>
      <div v-if="customers.length === 0" class="empty-state">No customers yet. Add one to start.</div>
      <div v-for="customer in customers" :key="customer.id" class="customer-card">
        <div class="customer-header">
          <div>
            <h3>{{ customer.name }}</h3>
            <p>{{ customer.email }} • {{ customer.phone }}</p>
            <p class="address">{{ customer.address }}</p>
          </div>
          <div class="button-group">
            <button class="secondary" type="button" @click="startCustomerEdit(customer)">Edit</button>
            <button class="danger" type="button" @click="deleteCustomer(customer.id)">Delete</button>
          </div>
        </div>

        <div class="account-list">
          <div v-if="getAccountsForCustomer(customer.id).length === 0" class="empty-state small">
            No accounts linked to this customer.
          </div>
          <div v-for="account in getAccountsForCustomer(customer.id)" :key="account.id" class="account-item">
            <div>
              <strong>{{ account.accountNumber }}</strong>
              <span>{{ account.type }}</span>
              <span>Balance: ${{ account.balance }}</span>
            </div>
            <div class="button-group">
              <button class="secondary" type="button" @click="startAccountEdit(account)">Edit</button>
              <button class="danger" type="button" @click="deleteAccount(account.id)">Delete</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';

const customers = ref([]);
const accounts = ref([]);
const message = ref('');
const isEditingCustomer = ref(false);
const isEditingAccount = ref(false);
const accountTypes = ['Checking', 'Savings', 'Credit'];
const apiBase = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ? 'http://127.0.0.1:3001/api'
  : '/api';

function apiUrl(path) {
  return `${apiBase}${path}`;
}

const customerForm = reactive({
  id: '',
  name: '',
  email: '',
  phone: '',
  address: '',
});

const accountForm = reactive({
  id: '',
  customerId: '',
  accountNumber: '',
  type: 'Checking',
  balance: 0,
});

function resetCustomerForm() {
  isEditingCustomer.value = false;
  Object.assign(customerForm, { id: '', name: '', email: '', phone: '', address: '' });
}

function resetAccountForm() {
  isEditingAccount.value = false;
  Object.assign(accountForm, { id: '', customerId: '', accountNumber: '', type: 'Checking', balance: 0 });
}

function showMessage(text) {
  message.value = text;
  window.setTimeout(() => {
    message.value = '';
  }, 3000);
}

async function loadData() {
  const maxAttempts = 8;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const [customerResponse, accountResponse] = await Promise.all([
        fetch(apiUrl('/customers')),
        fetch(apiUrl('/accounts')),
      ]);

      if (!customerResponse.ok || !accountResponse.ok) {
        throw new Error('Bank API was not ready');
      }

      customers.value = await customerResponse.json();
      accounts.value = await accountResponse.json();
      return;
    } catch (error) {
      if (attempt === maxAttempts) {
        showMessage('Unable to reach the local bank API');
        return;
      }

      await new Promise((resolve) => window.setTimeout(resolve, 500));
    }
  }
}

async function saveCustomer() {
  const payload = {
    name: customerForm.name,
    email: customerForm.email,
    phone: customerForm.phone,
    address: customerForm.address,
  };

  const url = isEditingCustomer.value ? apiUrl(`/customers/${customerForm.id}`) : apiUrl('/customers');
  const method = isEditingCustomer.value ? 'PUT' : 'POST';

  try {
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.text();
      showMessage(error || 'Unable to save customer');
      return;
    }

    showMessage(isEditingCustomer.value ? 'Customer updated successfully' : 'Customer registered successfully');
    resetCustomerForm();
    await loadData();
  } catch (error) {
    showMessage('Unable to save customer');
  }
}

async function saveAccount() {
  const payload = {
    customerId: accountForm.customerId,
    accountNumber: accountForm.accountNumber,
    type: accountForm.type,
    balance: Number(accountForm.balance),
  };

  const url = isEditingAccount.value ? apiUrl(`/accounts/${accountForm.id}`) : apiUrl('/accounts');
  const method = isEditingAccount.value ? 'PUT' : 'POST';

  try {
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.text();
      showMessage(error || 'Unable to save account');
      return;
    }

    showMessage(isEditingAccount.value ? 'Account updated successfully' : 'Account created successfully');
    resetAccountForm();
    await loadData();
  } catch (error) {
    showMessage('Unable to save account');
  }
}

function startCustomerEdit(customer) {
  isEditingCustomer.value = true;
  Object.assign(customerForm, {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    address: customer.address,
  });
}

function startAccountEdit(account) {
  isEditingAccount.value = true;
  Object.assign(accountForm, {
    id: account.id,
    customerId: account.customerId,
    accountNumber: account.accountNumber,
    type: account.type,
    balance: account.balance,
  });
}

async function deleteCustomer(id) {
  try {
    const response = await fetch(apiUrl(`/customers/${id}`), { method: 'DELETE' });
    if (!response.ok) {
      showMessage('Unable to delete customer');
      return;
    }

    showMessage('Customer deleted');
    await loadData();
  } catch (error) {
    showMessage('Unable to delete customer');
  }
}

async function deleteAccount(id) {
  try {
    const response = await fetch(apiUrl(`/accounts/${id}`), { method: 'DELETE' });
    if (!response.ok) {
      showMessage('Unable to delete account');
      return;
    }

    showMessage('Account deleted');
    await loadData();
  } catch (error) {
    showMessage('Unable to delete account');
  }
}

function getAccountsForCustomer(customerId) {
  return accounts.value.filter((account) => account.customerId === customerId);
}

onMounted(() => {
  loadData();
});
</script>
