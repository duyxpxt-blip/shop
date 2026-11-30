import express from 'express';
import { productAdapter } from '../models/productAdapter.js';

const router = express.Router();

router.get('/', (req, res) => {
  res.json({ success: true, products: productAdapter.list() });
});

router.get('/:id', (req, res) => {
  const product = productAdapter.getById(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm.' });
  }
  res.json({ success: true, product });
});

export default router;
