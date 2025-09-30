import React from "react";
import ReactDOM from "react-dom/client";
import App from "./app.jsx";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import { NotificationProvider } from "./contexts/NotificationContext.jsx";
import { ChatProvider } from "./contexts/ChatContext.jsx";
import { PostProvider } from "./contexts/PostContext.jsx";
import { VagaProvider } from "./contexts/VagaContext.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render
(
  <React.StrictMode>
    <NotificationProvider>
      <AuthProvider>
        <ChatProvider>
          <PostProvider>
            <VagaProvider>
              <App />
            </VagaProvider>
          </PostProvider>
        </ChatProvider>
      </AuthProvider>
    </NotificationProvider>
  </React.StrictMode>
);