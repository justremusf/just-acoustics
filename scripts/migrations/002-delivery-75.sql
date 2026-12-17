-- Apply before deploying the new checkout. Preserve previous orders and payment references.
ALTER TABLE ja_orders
  DROP CONSTRAINT ja_orders_delivery_cents_check,
  ADD CONSTRAINT ja_orders_delivery_cents_check CHECK (delivery_cents IN (5000, 7500));
