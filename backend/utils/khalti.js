import axios from 'axios';

const KHALTI_API = process.env.KHALTI_API_URL || 'https://a.khalti.com/api/v2/epayment';
const KHALTI_SECRET = process.env.KHALTI_SECRET_KEY;

export const initiateKhaltiPayment = async ({ amount, orderId, orderName, customerInfo, returnUrl, websiteUrl }) => {
  const response = await axios.post(
    KHALTI_API + '/initiate/',
    {
      return_url: returnUrl,
      website_url: websiteUrl,
      amount: amount * 100,
      purchase_order_id: orderId,
      purchase_order_name: orderName,
      customer_info: customerInfo,
    },
    {
      headers: {
        Authorization: 'Key ' + KHALTI_SECRET,
        'Content-Type': 'application/json',
      },
    }
  );
  return response.data;
};

export const verifyKhaltiPayment = async (pidx) => {
  const response = await axios.post(
    KHALTI_API + '/lookup/',
    { pidx },
    {
      headers: {
        Authorization: 'Key ' + KHALTI_SECRET,
        'Content-Type': 'application/json',
      },
    }
  );
  return response.data;
};
