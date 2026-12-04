import { BrowserRouter } from "react-router-dom";
import { createRoot } from "react-dom/client";
import UserContextProvider from "./context/UserContent";
import CartContextProvider from "./context/CartContext";
import WishlistContextProvider from "./context/WishlistContext";
import App from "./App";
import "./styles/global.css";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <UserContextProvider>
      <CartContextProvider>
        <WishlistContextProvider>
          <App />
        </WishlistContextProvider>
      </CartContextProvider>
    </UserContextProvider>
  </BrowserRouter>
);