import express from 'express';
import cors from 'cors';
import authRoutes from './modules/auth.routes';
import userRoutes from './modules/user.routes';
import addressRoutes from './modules/address.routes';
import categoryRoutes from './modules/category.routes';
import productRoutes from './modules/product.routes';
import cartRoutes from './modules/cart.routes';
import orderRoutes from './modules/order.routes';
import voucherRoutes from './modules/voucher.routes';
import reviewRoutes from './modules/review.routes';
import notificationRoutes from './modules/notification.routes';
import bannerRoutes from './modules/banner.routes';
import adminRoutes from './modules/admin.routes';
import favoriteRoutes from './modules/favorite.routes';
import deliveryZoneRoutes from './modules/deliveryZone.routes';
import configRoutes from './modules/config.routes';
import supportRoutes from './modules/support.routes';
import walletRoutes from './modules/wallet.routes';
import loyaltyRoutes from './modules/loyalty.routes';
import { notFoundHandler, errorHandler } from './middlewares/errorHandler';

export const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.get('/health', (_req, res) => res.json({ success: true, data: { status: 'ok' } }));

const v1 = express.Router();
v1.use('/auth', authRoutes);
v1.use(userRoutes);
v1.use(addressRoutes);
v1.use(categoryRoutes);
v1.use(productRoutes);
v1.use(cartRoutes);
v1.use(orderRoutes);
v1.use(voucherRoutes);
v1.use(reviewRoutes);
v1.use(notificationRoutes);
v1.use(bannerRoutes);
v1.use(adminRoutes);
v1.use(favoriteRoutes);
v1.use(deliveryZoneRoutes);
v1.use(configRoutes);
v1.use(supportRoutes);
v1.use(walletRoutes);
v1.use(loyaltyRoutes);

app.use('/api/v1', v1);

app.use(notFoundHandler);
app.use(errorHandler);
