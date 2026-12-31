-- removes only the rate limits. Cost hiding, reviewer privacy and the confirmed-email admin check stay.
drop trigger if exists orders_limit on public.orders;
drop trigger if exists enquiries_limit on public.enquiries;
drop trigger if exists newsletter_limit on public.newsletter_subscribers;
drop trigger if exists contact_limit on public.contact_messages;
