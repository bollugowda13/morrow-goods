import { configureStore, createSlice } from "@reduxjs/toolkit";

function loadStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

// Authentication state
const authSlice = createSlice({
  name: "auth",
  initialState: loadStorage("morrowAuth", {
    user: null,
    token: null
  }),

  reducers: {
    loginSuccess: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
    },

    logout: (state) => {
      state.user = null;
      state.token = null;
    }
  }
});

// Shopping cart state
const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: loadStorage("morrowCart", [])
  },

  reducers: {
    addToCart: (state, action) => {
      const product = action.payload;

      if (product.stock <= 0) return;

      const existing = state.items.find(
        item => item._id === product._id
      );

      if (existing) {
        existing.quantity = Math.min(
          existing.quantity + 1,
          product.stock,
          99
        );

        existing.stock = product.stock;
        existing.price = product.price;
      } else {
        state.items.push({
          ...product,
          quantity: 1
        });
      }
    },

    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;

      const item = state.items.find(
        item => item._id === id
      );

      if (item && Number.isInteger(quantity)) {
        item.quantity = Math.max(
          1,
          Math.min(quantity, item.stock, 99)
        );
      }
    },

    removeFromCart: (state, action) => {
      state.items = state.items.filter(
        item => item._id !== action.payload
      );
    },

    clearCart: (state) => {
      state.items = [];
    }
  },

  extraReducers: builder => {
    builder.addCase(authSlice.actions.logout, state => {
      state.items = [];
    });
  }
});

export const { loginSuccess, logout } = authSlice.actions;

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart
} = cartSlice.actions;

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    cart: cartSlice.reducer
  }
});

store.subscribe(() => {
  try {
    const state = store.getState();

    localStorage.setItem(
      "morrowAuth",
      JSON.stringify(state.auth)
    );

    localStorage.setItem(
      "morrowCart",
      JSON.stringify(state.cart.items)
    );
  } catch {
    // Continue if browser storage is unavailable
  }
});