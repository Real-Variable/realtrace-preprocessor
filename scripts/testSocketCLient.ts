import { io } from "socket.io-client";

const socket = io("http://localhost:3000"); 
const orgId = "Yusen Logistics";

socket.on("connect", () => {
  console.log(" Connected to backend via socket, ID:", socket.id);

 
  socket.emit("joinOrg", orgId);
});


socket.on("documentUploaded", (data: any) => {
  console.log("📢 Received alert:", data);
});

socket.on("disconnect", () => {
  console.log("❌ Disconnected");
});
