/* 67ship.com - i18n.js - PLAIN ENGLISH VERSION */
/* This file is just the WORDS for the site. English words + Spanish words. */
/* Same exact words. Nothing was changed. Only headings were added so you know where each group lives. */

const I18N = {
  /* --- ENGLISH WORDS --- */
  en: {
    /* Home / Login box at the top */
    welcome_title:'Ship Smart with 67ship',
    welcome_sub:'Log in to get your best deal price. Member = 31% off retail.',
    stay:'Stay signed in',
    or_divider:'or',
    google_login:'Log in with Google',
    google_signup:'Sign up with Google',
    trouble:'Trouble logging in?',
    forgot:'Forgot password?',
    guest_title:'Just need one label?',
    guest_box_sub:'No account needed. Guest = 10% off retail.',
    guest_ship_btn:'Ship a Package as Guest →',
    nav_api:'API Test',
    login_btn:'Log In',
    signup_btn:'Create a FREE account',

    /* Big headline on home page */
    hero_pill:'SIMPLE SHIPPING - BEST DEAL PRICE',
    hero_title:'Cheap shipping,',
    hero_title_blue:'without',
    hero_title_orange:'the hassle.',
    hero_sub:'The lowest / best deal price for your package. Create a free account, buy your label in minutes, drop it off, done.',
    hero_create:'Create Free Account →',
    hero_ship:'Ship a Package',
    trust1:'✓ No hidden fees',
    trust2:'✓ All major carriers',
    trust3:'✓ Live API rates',

    /* How it works - 3 boxes */
    how_title:'How it works',
    how_sub:'Three steps, done in minutes.',
    how1_title:'1. Create free account',
    how1_text:'Name, email, password. No card to start.',
    how2_title:'2. Enter your package',
    how2_text:'From, to, weight, box size. Rates come from the live API.',
    how3_title:'3. Buy & print label',
    how3_text:'Pick a carrier. Print, stick, drop off.',

    /* Sign up page */
    signup_title:'Create a FREE account',
    signup_sub:'Join 67ship in under a minute. Member = 31% off retail.',
    label_name:'Full Name',
    label_first:'First Name',
    label_last:'Last Name',
    label_email:'Email',
    label_pass:'Password',
    signup_btn2:'Create Free Account →',
    have_account:'Already have an account?',
    login_link:'Log in',

    /* Log in page */
    login_title:'Log in',
    login_title2:'Welcome Back to 67ship',
    login_sub:'Welcome back to 67ship.',
    login_btn2:'Log In →',
    no_account:'No account?',
    signup_link:'Create free account',
    terms1:'By creating an account you agree to our',
    terms2:'and',

    /* Dashboard - after you log in */
    hi:'Hi,',
    dash_sub:'This is your dashboard.',
    dash_ship_title:'Ship a package',
    dash_ship_text:'Start a new label.',
    dash_ship_btn:'New Shipment →',
    dash_shipments_title:'Your shipments',
    view_all:'View All',
    dash_api_title:'API Test',
    test_api_btn:'Test API →',

    /* Ship a package page */
    ship_title:'Ship a package',
    ship_sub:'Rates come from the live API via the server.',
    owner_on:'Owner ON - My Cost',
    owner_off:'Owner OFF - Customer Prices',
    show_member:'Show Member Prices Instead',
    show_guest:'Show Guest Prices Instead',
    guest_note:'Guest checkout works. No account needed. You just need a sender address for the label.',

    /* Sender address - plain typing, no popup */
    sender_title:'Sender Address',
    sender_sub:'This goes on the label as the return address. Plain typing. No popup. No Google cost.',
    sender_name:'Sender Full Name',
    sender_street:'Sender Street Address',
    sender_apt:'Apt / Suite (Optional)',
    sender_city:'Sender City',
    sender_state:'Sender State',
    sender_zip:'Sender ZIP',

    /* Receiver address - this one DOES get the Google popup */
    receiver_title:'Receiver Address',
    receiver_sub:'Where is it going? Type street + city, e.g. 338 Sycamore Brookville. Tap a suggestion to use it, or press Tab / Enter to keep what you typed - still 1 token for this address.',
    receiver_name:'Receiver Full Name',
    receiver_street:'Receiver Street Address',
    receiver_city:'Receiver City',
    receiver_state:'Receiver State',
    receiver_zip:'Receiver ZIP',

    /* Weight + box size */
    weight_label:'Weight',
    box_label:'Box Size (in)',
    live_title:'Live price update when you change box size',
    live_sub:'watch the price change live.',
    billable:'Billable:',
    dim_label:'Dim:',
    starting_label:'Starting at',
    get_rates:'Get Live Rates →',

    /* Checkout page */
    checkout_title:'Checkout',
    checkout_sub:'Enter your card to buy this label. Guest checkout works.',
    email_label:'Email For Label',
    card_name:'Cardholder Name',
    card_num:'Card Number',
    expiry:'Expiry',
    cvc:'CVC',
    billing_zip:'Billing ZIP',
    pay_btn:'Pay →',
    secure:'🔒 Secure checkout • Card info is not saved on this device',
    test_note:'Live mode - real card is charged via Stripe. Payout goes to Chase. Billing ZIP must match card.',
    back_rates:'← Back to Rates',

    /* Shipments page */
    shipments_title:'Your shipments',
    shipments_sub:'All your labels in one place.',
    back_dash:'← Back to Dashboard',

    /* API Test page */
    api_title:'API Test',
    api_sub:'This page does NOT ask for your key. The key lives on the server in Render Environment Variables. This page just asks the server "is the API connected?" and shows the server answer. No key ever appears in the browser or in index.js.',
    api_btn:'Test API On Server →',
    api_note:'To set the key: Render > Your Service > Environment > Add CARRIER_API_URL and CARRIER_API_KEY > Save > Redeploy. For address autocomplete add GOOGLE_API_KEY the same way.',

    /* Footer + price list */
    footer_tag:'Cheap shipping, without the hassle.',
    footer_sub:'Simple, transparent 67ship rates.',
    choose_service:'Choose a Service',
    sort_by:'Sort by:',
    sort_best:'Best',
    sort_cheapest:'Cheapest',
    buy_label:'Buy Label →',
    save_line:'Save',
    deepest:'Deepest discount available',
    owner_only:'Owner ON - My Cost',
    from_label:'From:',
    to_label:'To:',
    total_label:'Total',
    guest_prices:'Showing GUEST prices - 10% off retail. Create free account to save more.',
    member_prices:'Showing MEMBER prices - 31% off retail. Create free account to get these prices.',
    shipments_empty:'No shipments yet.',

    /* Grey example text inside the boxes - placeholders */
    ph_name:'Your full name',
    ph_first:'First',
    ph_last:'Last',
    ph_email:'you@email.com',
    ph_pass:'Create password',
    ph_pass2:'Password',
    ph_street:'Street address',
    ph_street_autocomplete:'Type street + city - e.g. 338 Sycamore Brookville',
    ph_apt:'Apt / Suite',
    ph_city:'City',
    ph_state:'CA',
    ph_zip:'91401',
    ph_to_name:'Who is it going to?',
    ph_email_label:'you@email.com - we send your label here',
    ph_card_name:'Name on card'
  },

  /* --- SPANISH WORDS - same groups, same order as English above --- */
  es: {
    /* Home / Login box at the top */
    welcome_title:'Envía Inteligente con 67ship',
    welcome_sub:'Inicia sesión para obtener tu mejor precio. Miembro = 31% de descuento.',
    stay:'Mantener sesión iniciada',
    or_divider:'o',
    google_login:'Iniciar sesión con Google',
    google_signup:'Registrarse con Google',
    trouble:'¿Problemas para iniciar sesión?',
    forgot:'¿Olvidaste tu contraseña?',
    guest_title:'¿Solo necesitas una etiqueta?',
    guest_box_sub:'No necesitas cuenta. Invitado = 10% de descuento.',
    guest_ship_btn:'Enviar paquete como invitado →',
    nav_api:'Prueba API',
    login_btn:'Iniciar sesión',
    signup_btn:'Crear cuenta gratis',

    /* Big headline on home page */
    hero_pill:'ENVÍO SIMPLE - MEJOR PRECIO',
    hero_title:'Envío barato,',
    hero_title_blue:'sin',
    hero_title_orange:'complicaciones.',
    hero_sub:'El precio más bajo / mejor oferta para tu paquete. Crea una cuenta gratis, compra tu etiqueta en minutos, entrégala y listo.',
    hero_create:'Crear cuenta gratis →',
    hero_ship:'Enviar un paquete',
    trust1:'✓ Sin cargos ocultos',
    trust2:'✓ Todas las paqueterías',
    trust3:'✓ Tarifas en vivo',

    /* How it works - 3 boxes */
    how_title:'Cómo funciona',
    how_sub:'Tres pasos, listo en minutos.',
    how1_title:'1. Crea cuenta gratis',
    how1_text:'Nombre, correo, contraseña. Sin tarjeta para empezar.',
    how2_title:'2. Ingresa tu paquete',
    how2_text:'De, para, peso, tamaño de caja. Tarifas en vivo de la API.',
    how3_title:'3. Compra e imprime etiqueta',
    how3_text:'Elige paquetería. Imprime, pega, entrega.',

    /* Sign up page */
    signup_title:'Crear cuenta gratis',
    signup_sub:'Únete a 67ship en menos de un minuto. Miembro = 31% de descuento.',
    label_name:'Nombre completo',
    label_first:'Nombre',
    label_last:'Apellido',
    label_email:'Correo',
    label_pass:'Contraseña',
    signup_btn2:'Crear cuenta gratis →',
    have_account:'¿Ya tienes cuenta?',
    login_link:'Iniciar sesión',

    /* Log in page */
    login_title:'Iniciar sesión',
    login_title2:'Bienvenido de nuevo a 67ship',
    login_sub:'Bienvenido de nuevo a 67ship.',
    login_btn2:'Iniciar sesión →',
    no_account:'¿No tienes cuenta?',
    signup_link:'Crear cuenta gratis',
    terms1:'Al crear una cuenta aceptas nuestros',
    terms2:'y',

    /* Dashboard - after you log in */
    hi:'Hola,',
    dash_sub:'Este es tu panel.',
    dash_ship_title:'Enviar un paquete',
    dash_ship_text:'Empieza una etiqueta nueva.',
    dash_ship_btn:'Nuevo envío →',
    dash_shipments_title:'Tus envíos',
    view_all:'Ver todos',
    dash_api_title:'Prueba API',
    test_api_btn:'Probar API →',

    /* Ship a package page */
    ship_title:'Enviar un paquete',
    ship_sub:'Las tarifas vienen de la API en vivo por el servidor.',
    owner_on:'Propietario ON - Mi costo',
    owner_off:'Propietario OFF - Precios de cliente',
    show_member:'Mostrar precios de miembro',
    show_guest:'Mostrar precios de invitado',
    guest_note:'El pago como invitado funciona. No necesitas cuenta. Solo necesitas dirección del remitente para la etiqueta.',

    /* Sender address - plain typing, no popup */
    sender_title:'Dirección del remitente',
    sender_sub:'Esto va en la etiqueta como dirección de retorno. Escritura normal. Sin ventana emergente. Sin costo de Google.',
    sender_name:'Nombre completo del remitente',
    sender_street:'Dirección del remitente',
    sender_apt:'Apt / Suite (Opcional)',
    sender_city:'Ciudad del remitente',
    sender_state:'Estado del remitente',
    sender_zip:'Código postal del remitente',

    /* Receiver address - this one DOES get the Google popup */
    receiver_title:'Dirección del destinatario',
    receiver_sub:'¿A dónde va? Escribe calle + ciudad, ej. 338 Sycamore Brookville. Toca una sugerencia para usarla, o pulsa Tab / Enter para quedarte con lo que escribiste.',
    receiver_name:'Nombre completo del destinatario',
    receiver_street:'Dirección del destinatario',
    receiver_city:'Ciudad del destinatario',
    receiver_state:'Estado del destinatario',
    receiver_zip:'Código postal del destinatario',

    /* Weight + box size */
    weight_label:'Peso',
    box_label:'Tamaño de caja (pulg)',
    live_title:'Precio en vivo cuando cambias el tamaño de caja',
    live_sub:'mira cómo cambia el precio en vivo.',
    billable:'Facturable:',
    dim_label:'Dim:',
    starting_label:'Desde',
    get_rates:'Ver tarifas en vivo →',

    /* Checkout page */
    checkout_title:'Pago',
    checkout_sub:'Ingresa tu tarjeta para comprar esta etiqueta. El pago como invitado funciona.',
    email_label:'Correo para la etiqueta',
    card_name:'Nombre en la tarjeta',
    card_num:'Número de tarjeta',
    expiry:'Vencimiento',
    cvc:'CVC',
    billing_zip:'Código postal de facturación',
    pay_btn:'Pagar →',
    secure:'🔒 Pago seguro • La tarjeta no se guarda en este dispositivo',
    test_note:'Modo prueba - usa tarjeta de prueba 4242 4242 4242 4242, cualquier fecha futura, cualquier CVC. No se cobra ninguna tarjeta real en esta versión.',
    back_rates:'← Volver a tarifas',

    /* Shipments page */
    shipments_title:'Tus envíos',
    shipments_sub:'Todas tus etiquetas en un lugar.',
    back_dash:'← Volver al panel',

    /* API Test page */
    api_title:'Prueba API',
    api_sub:'Esta página NO pide tu clave. La clave vive en el servidor en Variables de Entorno de Render. Esta página solo pregunta al servidor "¿está conectada la API?" y muestra la respuesta del servidor. Nunca aparece ninguna clave en el navegador ni en index.js.',
    api_btn:'Probar API en servidor →',
    api_note:'Para poner la clave: Render > Tu servicio > Environment > Agrega CARRIER_API_URL y CARRIER_API_KEY > Guardar > Redeploy. Para autocompletar agrega GOOGLE_API_KEY igual.',

    /* Footer + price list */
    footer_tag:'Envío barato, sin complicaciones.',
    footer_sub:'Tarifas simples y transparentes de 67ship.',
    choose_service:'Elige un servicio',
    sort_by:'Ordenar por:',
    sort_best:'Mejor',
    sort_cheapest:'Más barato',
    buy_label:'Comprar etiqueta →',
    save_line:'Ahorra',
    deepest:'Mejor descuento disponible',
    owner_only:'Propietario ON - Mi costo',
    from_label:'De:',
    to_label:'Para:',
    total_label:'Total',
    guest_prices:'Mostrando precios de INVITADO - 10% de descuento. Crea cuenta gratis para ahorrar más.',
    member_prices:'Mostrando precios de MIEMBRO - 31% de descuento. Crea cuenta gratis para obtener estos precios.',
    shipments_empty:'Aún no hay envíos.',

    /* Grey example text inside the boxes - placeholders */
    ph_name:'Tu nombre completo',
    ph_first:'Nombre',
    ph_last:'Apellido',
    ph_email:'tu@correo.com',
    ph_pass:'Crea contraseña',
    ph_pass2:'Contraseña',
    ph_street:'Dirección',
    ph_street_autocomplete:'Escribe calle + ciudad - ej. 338 Sycamore Brookville',
    ph_apt:'Apt / Suite',
    ph_city:'Ciudad',
    ph_state:'CA',
    ph_zip:'91401',
    ph_to_name:'¿Para quién es?',
    ph_email_label:'tu@correo.com - te enviamos tu etiqueta aquí',
    ph_card_name:'Nombre en la tarjeta'
  },
};

// I18N loaded from i18n.js
