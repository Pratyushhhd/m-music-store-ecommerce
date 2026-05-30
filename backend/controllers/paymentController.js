import { query } from '../config/db.js';
import { getEsewaFormData, verifyEsewaSignature } from '../utils/esewa.js';
import { initiateKhaltiPayment, verifyKhaltiPayment } from '../utils/khalti.js';
import { v4 as uuidv4 } from 'uuid';

export const initiateEsewa = async (req, res) => {
  const { orderId } = req.body;
  const orderResult = await query('SELECT * FROM orders WHERE id = $1 AND user_id = $2', [orderId, req.user.id]);
  if (orderResult.rows.length === 0) return res.status(404).json({ message: 'Order not found' });

  const order = orderResult.rows[0];
  const transactionUuid = uuidv4();

  await query(
    'UPDATE orders SET payment_reference = $1, payment_method = $2 WHERE id = $3',
    [transactionUuid, 'esewa', orderId]
  );

  const formData = getEsewaFormData({
    amount: order.total_amount,
    transactionUuid,
    successUrl: process.env.CLIENT_URL + '/checkout/success?method=esewa&order_id=' + orderId,
    failureUrl: process.env.CLIENT_URL + '/checkout/failure?order_id=' + orderId,
  });

  res.json(formData);
};

export const verifyEsewa = async (req, res) => {
  const { data } = req.query;
  if (!data) return res.status(400).json({ message: 'No data provided' });

  try {
    const decodedData = JSON.parse(Buffer.from(data, 'base64').toString('utf-8'));
    const isValid = verifyEsewaSignature(decodedData);

    if (!isValid) return res.status(400).json({ message: 'Invalid signature' });
    if (decodedData.status !== 'COMPLETE') return res.status(400).json({ message: 'Payment not complete' });

    const orderResult = await query(
      'SELECT id FROM orders WHERE payment_reference = $1',
      [decodedData.transaction_uuid]
    );

    if (orderResult.rows.length === 0) return res.status(404).json({ message: 'Order not found' });

    await query(
      'UPDATE orders SET payment_status = $1, status = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3',
      ['paid', 'processing', orderResult.rows[0].id]
    );

    res.json({ success: true, message: 'Payment verified' });
  } catch (error) {
    res.status(500).json({ message: 'Verification failed', error: error.message });
  }
};

export const initiateKhalti = async (req, res) => {
  const { orderId } = req.body;
  const orderResult = await query(
    'SELECT o.*, u.email, u.first_name, u.last_name, u.phone FROM orders o JOIN users u ON o.user_id = u.id WHERE o.id = $1 AND o.user_id = $2',
    [orderId, req.user.id]
  );
  if (orderResult.rows.length === 0) return res.status(404).json({ message: 'Order not found' });

  const order = orderResult.rows[0];

  try {
    const khaltiResponse = await initiateKhaltiPayment({
      amount: order.total_amount,
      orderId: order.order_number,
      orderName: 'Music Store Order ' + order.order_number,
      customerInfo: {
        name: order.first_name + ' ' + order.last_name,
        email: order.email,
        phone: order.phone || '9800000000',
      },
      returnUrl: process.env.CLIENT_URL + '/api/payments/khalti/verify',
      websiteUrl: process.env.CLIENT_URL,
    });

    await query(
      'UPDATE orders SET payment_reference = $1, payment_method = $2 WHERE id = $3',
      [khaltiResponse.pidx, 'khalti', orderId]
    );

    res.json({ paymentUrl: khaltiResponse.payment_url, pidx: khaltiResponse.pidx });
  } catch (error) {
    res.status(500).json({ message: 'Khalti initiation failed', error: error.message });
  }
};

export const verifyKhalti = async (req, res) => {
  const { pidx, order_id } = req.query;
  if (!pidx) return res.status(400).json({ message: 'Missing pidx' });

  try {
    const lookup = await verifyKhaltiPayment(pidx);

    if (lookup.status === 'Completed') {
      await query(
        'UPDATE orders SET payment_status = $1, status = $2, updated_at = CURRENT_TIMESTAMP WHERE payment_reference = $3',
        ['paid', 'processing', pidx]
      );
      return res.redirect(process.env.CLIENT_URL + '/checkout/success?method=khalti&order_id=' + order_id);
    }

    res.redirect(process.env.CLIENT_URL + '/checkout/failure?order_id=' + order_id);
  } catch (error) {
    res.redirect(process.env.CLIENT_URL + '/checkout/failure?order_id=' + order_id);
  }
};
