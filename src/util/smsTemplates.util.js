export const smsTemplates = {
  signup_otp: "Dear Customer, your PetZaade Style signup OTP is {{otp}}. Do not share this code with anyone. - PetZaade Style.",

  login_otp: "Your PetZaade Style login OTP is {{otp}}. This OTP is valid for 10 minutes. Do not share it with anyone.",

  booking_confirmation:
    "Dear {{name}}, your grooming booking is confirmed. Booking ID: {{booking_id}}. Date & Time: {{date}} {{time}}. Note: Only online payment accepted. Do not pay cash. – PetZaade Style",

  payment_success:
    "Dear {{name}}, your payment of {{amount}} for booking {{booking_id}} was successful. Thank you for choosing PetZaade Style.",

  groomer_assigned:
    "Dear {{name}} groomer {{groomer_name}} has been assigned to your booking {{booking_id}} will reach on {{date}} at {{time}} PetZaade Style",

  groomer_enroute:
    "Dear {{name}}, groomer {{groomer_name}} is on the way for your booking {{booking_id}}. Please keep your pet ready.",

  groomer_arrived:
    "Dear {{name}}, groomer {{groomer_name}} has arrived at your location for booking {{booking_id}}.",

  service_start_otp:
    "Dear {{name}} share OTP {{otp}} with your groomer to start the service for {{pet_name}} Booking ID: {{booking_id}} PetZaade Style",

  service_completed:
    "Dear {{name}} your grooming service for {{pet_name}} has been successfully completed. Booking ID: {{booking_id}} Thank you! PetZaade Style",

  booking_cancelled_user:
    "Your booking {{booking_id}} has been cancelled as per your request. – PetZaade Style",

  refund_initiated:
    "Dear {{name}}, your refund of ₹{{amount}} for booking {{booking_id}} has been initiated. It may take 3–5 working days.",

  refund_credited:
    "Dear {{name}}, refund {{amount}} for booking {{booking_id}} has been credited to your account. PetZaade Style",

  reschedule_confirmation:
    "Dear {{name}}, your booking {{booking_id}} has been rescheduled to {{date}} at {{time}}. – PetZaade Style.",

  new_booking_available:
    "New booking available. Booking ID: {{booking_id}}. Customer: {{name}}. Date & Time: {{date}} {{time}}. Please accept or reject.",

  booking_assigned:
    "Booking {{booking_id}} has been assigned to you. Date: {{date}} Time: {{time}}. Please prepare accordingly.",

  booking_accepted_groomer:
    "You have successfully accepted booking {{booking_id}}. Thank you! PetZaade Style",

  booking_rejected_groomer:
    "You have rejected booking {{booking_id}}. It will be reassigned automatically.",

  booking_cancelled_customer:
    "Booking {{booking_id}} has been cancelled by the customer. Thank you! PetZaade Style",

  payment_received_wallet:
    "{{amount}} added to your groomer wallet for booking {{booking_id}}. Thank you! PetZaade Style",

  service_reminder_groomer:
    "Reminder: You have a grooming appointmen {{booking_id}} scheduled for {{date}} at {{time}}. Thank you! PetZaade Style",

  monthly_earnings:
    "Your total earnings for this month are {{amount}}. Thank you! PetZaade Style",

  groomer_verification_pending:
    "Your verification documents are pending. Please upload to activate your groomer account.",

  groomer_account_approved:
    "Congratulations! Your PetZaade Style groomer account has been approved and activated.",

  groomer_account_rejected:
    "Dear {{name}}, your groomer account request has been rejected. Please update your details and reapply. Thank you! PetZaade Style",

  groomer_request_submitted:
    "Dear {{name}}, your groomer application has been submitted successfully. We will update you after verification. Thank you! PetZaade Style"
};
