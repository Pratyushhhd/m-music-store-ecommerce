import crypto from 'crypto';

const ESEWA_SECRET = process.env.ESEWA_SECRET_KEY || '8gBm/:&EnhH.1/q';
const ESEWA_PRODUCT_CODE = process.env.ESEWA_PRODUCT_CODE || 'EPAYTEST';
const ESEWA_GATEWAY_URL = process.env.ESEWA_GATEWAY_URL || 'https://rc-epay.esewa.com.np/api/epay/main/v2/form';

export const generateEsewaSignature = (totalAmount, transactionUuid) => {
  const message = 'total_amount=' + totalAmount + ',transaction_uuid=' + transactionUuid + ',product_code=' + ESEWA_PRODUCT_CODE;
  return crypto.createHmac('sha256', ESEWA_SECRET).update(message).digest('base64');
};

export const verifyEsewaSignature = (data) => {
  const signedFields = data.signed_field_names.split(',');
  const message = signedFields.map(f => f + '=' + data[f]).join(',');
  const hmac = crypto.createHmac('sha256', ESEWA_SECRET).update(message).digest('base64');
  return hmac === data.signature;
};

export const getEsewaFormData = ({ amount, transactionUuid, successUrl, failureUrl }) => {
  const totalAmount = parseFloat(amount).toFixed(2);
  const signature = generateEsewaSignature(totalAmount, transactionUuid);

  return {
    amount: totalAmount,
    tax_amount: "0",
    total_amount: totalAmount,
    transaction_uuid: transactionUuid,
    product_code: ESEWA_PRODUCT_CODE,
    product_service_charge: "0",
    product_delivery_charge: "0",
    success_url: successUrl,
    failure_url: failureUrl,
    signed_field_names: "total_amount,transaction_uuid,product_code",
    signature: signature,
    gateway_url: ESEWA_GATEWAY_URL
  };
};
