import express from "express";
import { AppDataSource } from "./config/database";
import categoryRoutes from "./routes/category.routes";
import productRoutes from "./routes/product.routes";
import purchaseRoutes from "./routes/purchase.routes";

const app = express();

app.use(express.json());
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/purchases", purchaseRoutes);

const PORT = Number(process.env.PORT) || 5000;

AppDataSource.initialize()
.then(() =>{
    console.log("Database connection established successfully");
app.listen(PORT, () =>{
    console.log(`Server is running on port ${PORT}`);
});

})
.catch((error:any) => {
    console.error("Error during database connection initialization", error);
    process.exit(1); // Exit the process with an error code
});