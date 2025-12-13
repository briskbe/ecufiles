// Email Templates Import Script for Browser Console
// Run this in the browser console (F12) while logged in as admin on production
// Make sure you're on the production site and logged in as admin!

(async function() {
  console.log('Starting email template import...');
  
  // Fetch existing templates
  const response = await fetch('/api/admin/email-templates');
  const existingTemplates = await response.json();
  console.log('Found ' + existingTemplates.length + ' existing templates in database');
  
  // Create a map of existing templates by emailType
  const existingByType = {};
  for (const t of existingTemplates) {
    if (t.emailType) {
      existingByType[t.emailType] = t;
    }
  }

  // Templates to import (40 templates with full translations)
  const templates = [
  {
    "name": "Update support ticket voor admin",
    "description": "Dit wordt gebruikt wanneer een support ticket wordt aangepast.",
    "variables": [
      "ticketId",
      "ticketSubject",
      "customerName",
      "message"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "ticket_updated_admin",
    "translations": [
      {
        "language": "de",
        "subject": "Support-Ticket {{ticketId}} wurde aktualisiert (HP Chiptuningfiles)",
        "htmlContent": "<h2>Ticket Aktualisiert</h2><p>Ein Support-Ticket für {{ticketSubject}} wurde aktualisiert.</p><p><strong>Kunde:</strong> {{customerName}}</p><p><strong>Nachricht:</strong> {{message}}</p><p><strong>Ticket-ID:</strong> {{ticketId}}</p><p><strong>Betreff:</strong> {{ticketSubject}}</p>"
      },
      {
        "language": "en",
        "subject": "Support ticket {{ticketId}} is updated (HP Chiptuningfiles)",
        "htmlContent": "A support ticket for {{ticketSubject}} has been created. <br>\n\n<br>Customer:\n{{customerName}}\n\n<br>Message:\n{{message}}\n\n<br>Ticket ID:\n{{ticketId}}\n\n<br>Ticket Subject:\n{{ticketSubject}}"
      },
      {
        "language": "fr",
        "subject": "Ticket de support {{ticketId}} mis à jour (HP Chiptuningfiles)",
        "htmlContent": "<h2>Ticket Mis à Jour</h2><p>Un ticket de support pour {{ticketSubject}} a été mis à jour.</p><p><strong>Client:</strong> {{customerName}}</p><p><strong>Message:</strong> {{message}}</p><p><strong>ID du ticket:</strong> {{ticketId}}</p><p><strong>Sujet:</strong> {{ticketSubject}}</p>"
      },
      {
        "language": "hr",
        "subject": "Tiket podrške {{ticketId}} je ažuriran (HP Chiptuningfiles)",
        "htmlContent": "<h2>Tiket Ažuriran</h2><p>Tiket podrške za {{ticketSubject}} je ažuriran.</p><p><strong>Kupac:</strong> {{customerName}}</p><p><strong>Poruka:</strong> {{message}}</p><p><strong>ID tiketa:</strong> {{ticketId}}</p><p><strong>Predmet:</strong> {{ticketSubject}}</p>"
      },
      {
        "language": "nl",
        "subject": "Supportticket {{ticketId}} is bijgewerkt (HP Chiptuningfiles)",
        "htmlContent": "<h2>Ticket Bijgewerkt</h2><p>Een supportticket voor {{ticketSubject}} is bijgewerkt.</p><p><strong>Klant:</strong> {{customerName}}</p><p><strong>Bericht:</strong> {{message}}</p><p><strong>Ticket ID:</strong> {{ticketId}}</p><p><strong>Onderwerp:</strong> {{ticketSubject}}</p>"
      },
      {
        "language": "sr",
        "subject": "Тикет подршке {{ticketId}} је ажуриран (HP Chiptuningfiles)",
        "htmlContent": "<h2>Тикет Ажуриран</h2><p>Тикет подршке за {{ticketSubject}} је ажуриран.</p><p><strong>Купац:</strong> {{customerName}}</p><p><strong>Порука:</strong> {{message}}</p><p><strong>ИД тикета:</strong> {{ticketId}}</p><p><strong>Предмет:</strong> {{ticketSubject}}</p>"
      },
      {
        "language": "tr",
        "subject": "Destek talebi {{ticketId}} güncellendi (HP Chiptuningfiles)",
        "htmlContent": "<h2>Talep Güncellendi</h2><p>{{ticketSubject}} için bir destek talebi güncellendi.</p><p><strong>Müşteri:</strong> {{customerName}}</p><p><strong>Mesaj:</strong> {{message}}</p><p><strong>Talep ID:</strong> {{ticketId}}</p><p><strong>Konu:</strong> {{ticketSubject}}</p>"
      }
    ]
  },
  {
    "name": "Orderbevestiging",
    "description": "Wanneer een order geplaatst maar nog niet betaald is.",
    "variables": [
      "orderId",
      "customerName",
      "customerEmail",
      "vehicleMake",
      "vehicleModel",
      "engine",
      "ecuType"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "order_placed_admin",
    "translations": [
      {
        "language": "de",
        "subject": "Neue Bestellung #{{orderId}} - {{vehicleMake}} {{vehicleModel}}",
        "htmlContent": "<h2>Neue Bestellung Eingegangen</h2><p>Eine neue Tuning-Datei-Bestellung wurde aufgegeben.</p><p><strong>Kunde:</strong> {{customerName}} ({{customerEmail}})</p><p><strong>Bestellnummer:</strong> #{{orderId}}</p><p><strong>Fahrzeug:</strong> {{vehicleMake}} {{vehicleModel}}</p><p><strong>Motor:</strong> {{engine}}</p><p><strong>Steuergerät:</strong> {{ecuType}}</p>"
      },
      {
        "language": "en",
        "subject": "New Order #{{orderId}} - {{vehicleMake}} {{vehicleModel}}",
        "htmlContent": "<h2>New Order Received</h2><p>A new tuning file order has been placed.</p><p><strong>Customer:</strong> {{customerName}} ({{customerEmail}})</p><p><strong>Order ID:</strong> #{{orderId}}</p><p><strong>Vehicle:</strong> {{vehicleMake}} {{vehicleModel}}</p><p><strong>Engine:</strong> {{engine}}</p><p><strong>ECU Type:</strong> {{ecuType}}</p><p><strong>Credits Used:</strong> {{creditsUsed}}</p>"
      },
      {
        "language": "fr",
        "subject": "Nouvelle commande #{{orderId}} - {{vehicleMake}} {{vehicleModel}}",
        "htmlContent": "<h2>Nouvelle Commande Reçue</h2><p>Une nouvelle commande de fichier de reprogrammation a été passée.</p><p><strong>Client:</strong> {{customerName}} ({{customerEmail}})</p><p><strong>Numéro de commande:</strong> #{{orderId}}</p><p><strong>Véhicule:</strong> {{vehicleMake}} {{vehicleModel}}</p><p><strong>Moteur:</strong> {{engine}}</p><p><strong>Type ECU:</strong> {{ecuType}}</p>"
      },
      {
        "language": "hr",
        "subject": "Nova narudžba #{{orderId}} - {{vehicleMake}} {{vehicleModel}}",
        "htmlContent": "<h2>Nova Narudžba Primljena</h2><p>Nova narudžba tuning datoteke je zaprimljena.</p><p><strong>Kupac:</strong> {{customerName}} ({{customerEmail}})</p><p><strong>Broj narudžbe:</strong> #{{orderId}}</p><p><strong>Vozilo:</strong> {{vehicleMake}} {{vehicleModel}}</p><p><strong>Motor:</strong> {{engine}}</p><p><strong>ECU tip:</strong> {{ecuType}}</p>"
      },
      {
        "language": "nl",
        "subject": "Nieuwe bestelling #{{orderId}} - {{vehicleMake}} {{vehicleModel}}",
        "htmlContent": "<h2>Nieuwe Bestelling Ontvangen</h2><p>Een nieuwe tuning bestandsbestelling is geplaatst.</p><p><strong>Klant:</strong> {{customerName}} ({{customerEmail}})</p><p><strong>Bestelnummer:</strong> #{{orderId}}</p><p><strong>Voertuig:</strong> {{vehicleMake}} {{vehicleModel}}</p><p><strong>Motor:</strong> {{engine}}</p><p><strong>ECU Type:</strong> {{ecuType}}</p>"
      },
      {
        "language": "sr",
        "subject": "Нова поруџбина #{{orderId}} - {{vehicleMake}} {{vehicleModel}}",
        "htmlContent": "<h2>Нова Поруџбина Примљена</h2><p>Нова поруџбина тунинг датотеке је примљена.</p><p><strong>Купац:</strong> {{customerName}} ({{customerEmail}})</p><p><strong>Број поруџбине:</strong> #{{orderId}}</p><p><strong>Возило:</strong> {{vehicleMake}} {{vehicleModel}}</p><p><strong>Мотор:</strong> {{engine}}</p><p><strong>ЕЦУ тип:</strong> {{ecuType}}</p>"
      },
      {
        "language": "tr",
        "subject": "Yeni sipariş #{{orderId}} - {{vehicleMake}} {{vehicleModel}}",
        "htmlContent": "<h2>Yeni Sipariş Alındı</h2><p>Yeni bir tuning dosyası siparişi verildi.</p><p><strong>Müşteri:</strong> {{customerName}} ({{customerEmail}})</p><p><strong>Sipariş No:</strong> #{{orderId}}</p><p><strong>Araç:</strong> {{vehicleMake}} {{vehicleModel}}</p><p><strong>Motor:</strong> {{engine}}</p><p><strong>ECU Tipi:</strong> {{ecuType}}</p>"
      }
    ]
  },
  {
    "name": "Subscription Purchased - Customer",
    "description": "Sent to customer when they purchase a new subscription",
    "variables": [
      "customerName",
      "subscriptionName",
      "creditsPerMonth",
      "monthlyPrice",
      "commitmentMonths"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "subscription_purchased_customer",
    "translations": [
      {
        "language": "de",
        "subject": "Willkommen bei {{subscriptionName}}!",
        "htmlContent": "<h2>Willkommen zu Ihrem neuen Abonnement, {{customerName}}!</h2><p>Vielen Dank für Ihr Abonnement von <strong>{{subscriptionName}}</strong>.</p><p><strong>Abonnement-Details:</strong></p><ul><li>Plan: {{subscriptionName}}</li><li>Credits pro Monat: {{creditsPerMonth}}</li><li>Monatlicher Preis: €{{monthlyPrice}}</li><li>Laufzeit: {{commitmentMonths}} Monate</li></ul><p>Ihre Credits wurden Ihrem Konto hinzugefügt und sind einsatzbereit.</p><p>Vielen Dank, dass Sie unsere Dienste gewählt haben!</p><p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "en",
        "subject": "Welcome to {{subscriptionName}}!",
        "htmlContent": "<h2>Welcome to your new subscription, {{customerName}}!</h2><p>Thank you for subscribing to <strong>{{subscriptionName}}</strong>.</p><p><strong>Subscription Details:</strong></p><ul><li>Plan: {{subscriptionName}}</li><li>Credits per month: {{creditsPerMonth}}</li><li>Monthly price: €{{monthlyPrice}}</li><li>Commitment: {{commitmentMonths}} months</li></ul><p>Your credits have been added to your account and are ready to use.</p><p>Thank you for choosing our services!</p>"
      },
      {
        "language": "fr",
        "subject": "Bienvenue dans {{subscriptionName}}!",
        "htmlContent": "<h2>Bienvenue dans votre nouvel abonnement, {{customerName}}!</h2><p>Merci de vous être abonné à <strong>{{subscriptionName}}</strong>.</p><p><strong>Détails de l'abonnement:</strong></p><ul><li>Plan: {{subscriptionName}}</li><li>Crédits par mois: {{creditsPerMonth}}</li><li>Prix mensuel: €{{monthlyPrice}}</li><li>Engagement: {{commitmentMonths}} mois</li></ul><p>Vos crédits ont été ajoutés à votre compte et sont prêts à être utilisés.</p><p>Merci d'avoir choisi nos services!</p><p>Cordialement,<br>L'équipe HP Chiptuningfiles</p>"
      },
      {
        "language": "hr",
        "subject": "Dobrodošli u {{subscriptionName}}!",
        "htmlContent": "<h2>Dobrodošli u vašu novu pretplatu, {{customerName}}!</h2><p>Hvala vam na pretplati na <strong>{{subscriptionName}}</strong>.</p><p><strong>Detalji pretplate:</strong></p><ul><li>Plan: {{subscriptionName}}</li><li>Krediti mjesečno: {{creditsPerMonth}}</li><li>Mjesečna cijena: €{{monthlyPrice}}</li><li>Obveza: {{commitmentMonths}} mjeseci</li></ul><p>Vaši krediti su dodani na vaš račun i spremni su za korištenje.</p><p>Hvala vam što ste odabrali naše usluge!</p><p>S poštovanjem,<br>HP Chiptuningfiles Tim</p>"
      },
      {
        "language": "nl",
        "subject": "Welkom bij {{subscriptionName}}!",
        "htmlContent": "<h2>Welkom bij uw nieuwe abonnement, {{customerName}}!</h2><p>Bedankt voor uw abonnement op <strong>{{subscriptionName}}</strong>.</p><p><strong>Abonnementsgegevens:</strong></p><ul><li>Plan: {{subscriptionName}}</li><li>Credits per maand: {{creditsPerMonth}}</li><li>Maandprijs: €{{monthlyPrice}}</li><li>Looptijd: {{commitmentMonths}} maanden</li></ul><p>Uw credits zijn toegevoegd aan uw account en klaar voor gebruik.</p><p>Bedankt dat u voor onze diensten heeft gekozen!</p><p>Met vriendelijke groet,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "sr",
        "subject": "Добродошли у {{subscriptionName}}!",
        "htmlContent": "<h2>Добродошли у вашу нову претплату, {{customerName}}!</h2><p>Хвала вам на претплати на <strong>{{subscriptionName}}</strong>.</p><p><strong>Детаљи претплате:</strong></p><ul><li>План: {{subscriptionName}}</li><li>Кредити месечно: {{creditsPerMonth}}</li><li>Месечна цена: €{{monthlyPrice}}</li><li>Обавеза: {{commitmentMonths}} месеци</li></ul><p>Ваши кредити су додати на ваш рачун и спремни су за коришћење.</p><p>Хвала вам што сте одабрали наше услуге!</p><p>С поштовањем,<br>HP Chiptuningfiles Тим</p>"
      },
      {
        "language": "tr",
        "subject": "{{subscriptionName}} Aboneliğine Hoş Geldiniz!",
        "htmlContent": "<h2>Yeni aboneliğinize hoş geldiniz, {{customerName}}!</h2><p><strong>{{subscriptionName}}</strong> aboneliğiniz için teşekkür ederiz.</p><p><strong>Abonelik Detayları:</strong></p><ul><li>Plan: {{subscriptionName}}</li><li>Aylık kredi: {{creditsPerMonth}}</li><li>Aylık fiyat: €{{monthlyPrice}}</li><li>Taahhüt: {{commitmentMonths}} ay</li></ul><p>Kredileriniz hesabınıza eklendi ve kullanıma hazır.</p><p>Hizmetlerimizi tercih ettiğiniz için teşekkürler!</p><p>Saygılarımızla,<br>HP Chiptuningfiles Ekibi</p>"
      }
    ]
  },
  {
    "name": "Subscription Purchased - Admin",
    "description": "Sent to admin when a customer purchases a new subscription",
    "variables": [
      "customerName",
      "customerEmail",
      "subscriptionName",
      "creditsPerMonth",
      "monthlyPrice",
      "commitmentMonths"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "subscription_purchased_admin",
    "translations": [
      {
        "language": "en",
        "subject": "New Subscription: {{customerName}} - {{subscriptionName}}",
        "htmlContent": "<h2>New Subscription Alert</h2><p>A new subscription has been purchased.</p><p><strong>Customer Details:</strong></p><ul><li>Name: {{customerName}}</li><li>Email: {{customerEmail}}</li></ul><p><strong>Subscription Details:</strong></p><ul><li>Plan: {{subscriptionName}}</li><li>Credits per month: {{creditsPerMonth}}</li><li>Monthly price: €{{monthlyPrice}}</li><li>Commitment: {{commitmentMonths}} months</li></ul>"
      }
    ]
  },
  {
    "name": "Subscription Cancelled - Customer",
    "description": "Sent to customer when they cancel their subscription",
    "variables": [
      "customerName",
      "subscriptionName",
      "endDate"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "subscription_cancelled_customer",
    "translations": [
      {
        "language": "de",
        "subject": "Bestätigung der Abonnement-Kündigung",
        "htmlContent": "<h2>Abonnement-Kündigung, {{customerName}}</h2><p>Ihr {{subscriptionName}} Abonnement wurde zur Kündigung eingeplant.</p><p>Ihr Abonnement bleibt aktiv bis <strong>{{endDate}}</strong>.</p><p>Sie erhalten weiterhin Ihre monatlichen Credits bis zu diesem Datum. Nach diesem Datum werden ungenutzte Abonnement-Credits von Ihrem Konto entfernt.</p><p>Wenn Sie Ihre Meinung ändern, können Sie Ihr Abonnement vor dem Enddatum reaktivieren.</p><p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "en",
        "subject": "Subscription Cancellation Confirmed",
        "htmlContent": "<h2>Subscription Cancellation, {{customerName}}</h2><p>Your {{subscriptionName}} subscription has been scheduled for cancellation.</p><p>Your subscription will remain active until <strong>{{endDate}}</strong>.</p><p>You will continue to receive your monthly credits until this date. After this date, unused subscription credits will be removed from your account.</p><p>If you change your mind, you can reactivate your subscription before the end date.</p>"
      },
      {
        "language": "fr",
        "subject": "Confirmation d'Annulation d'Abonnement",
        "htmlContent": "<h2>Annulation d'Abonnement, {{customerName}}</h2><p>Votre abonnement {{subscriptionName}} a été programmé pour annulation.</p><p>Votre abonnement restera actif jusqu'au <strong>{{endDate}}</strong>.</p><p>Vous continuerez à recevoir vos crédits mensuels jusqu'à cette date. Après cette date, les crédits d'abonnement non utilisés seront supprimés de votre compte.</p><p>Si vous changez d'avis, vous pouvez réactiver votre abonnement avant la date de fin.</p><p>Cordialement,<br>L'équipe HP Chiptuningfiles</p>"
      },
      {
        "language": "hr",
        "subject": "Potvrda Otkazivanja Pretplate",
        "htmlContent": "<h2>Otkazivanje Pretplate, {{customerName}}</h2><p>Vaša {{subscriptionName}} pretplata je zakazana za otkazivanje.</p><p>Vaša pretplata će ostati aktivna do <strong>{{endDate}}</strong>.</p><p>Nastavit ćete primati svoje mjesečne kredite do tog datuma. Nakon tog datuma, neiskorišteni krediti pretplate bit će uklonjeni s vašeg računa.</p><p>Ako promijenite mišljenje, možete ponovno aktivirati pretplatu prije datuma završetka.</p><p>S poštovanjem,<br>HP Chiptuningfiles Tim</p>"
      },
      {
        "language": "nl",
        "subject": "Bevestiging Opzegging Abonnement",
        "htmlContent": "<h2>Opzegging Abonnement, {{customerName}}</h2><p>Uw {{subscriptionName}} abonnement is gepland voor opzegging.</p><p>Uw abonnement blijft actief tot <strong>{{endDate}}</strong>.</p><p>U blijft uw maandelijkse credits ontvangen tot deze datum. Na deze datum worden ongebruikte abonnementscredits van uw account verwijderd.</p><p>Als u van gedachten verandert, kunt u uw abonnement vóór de einddatum opnieuw activeren.</p><p>Met vriendelijke groet,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "sr",
        "subject": "Потврда Отказивања Претплате",
        "htmlContent": "<h2>Отказивање Претплате, {{customerName}}</h2><p>Ваша {{subscriptionName}} претплата је заказана за отказивање.</p><p>Ваша претплата ће остати активна до <strong>{{endDate}}</strong>.</p><p>Наставићете да примате своје месечне кредите до тог датума. Након тог датума, неискоришћени кредити претплате биће уклоњени са вашег рачуна.</p><p>Ако промените мишљење, можете поново активирати претплату пре датума завршетка.</p><p>С поштовањем,<br>HP Chiptuningfiles Тим</p>"
      },
      {
        "language": "tr",
        "subject": "Abonelik İptali Onayı",
        "htmlContent": "<h2>Abonelik İptali, {{customerName}}</h2><p>{{subscriptionName}} aboneliğiniz iptal için planlandı.</p><p>Aboneliğiniz <strong>{{endDate}}</strong> tarihine kadar aktif kalacaktır.</p><p>Bu tarihe kadar aylık kredilerinizi almaya devam edeceksiniz. Bu tarihten sonra kullanılmayan abonelik kredileri hesabınızdan kaldırılacaktır.</p><p>Fikrinizi değiştirirseniz, bitiş tarihinden önce aboneliğinizi yeniden etkinleştirebilirsiniz.</p><p>Saygılarımızla,<br>HP Chiptuningfiles Ekibi</p>"
      }
    ]
  },
  {
    "name": "Subscription Cancelled - Admin",
    "description": "Sent to admin when a customer cancels their subscription",
    "variables": [
      "customerName",
      "customerEmail",
      "subscriptionName",
      "endDate"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "subscription_cancelled_admin",
    "translations": [
      {
        "language": "en",
        "subject": "Subscription Cancelled: {{customerName}} - {{subscriptionName}}",
        "htmlContent": "<h2>Subscription Cancellation Alert</h2><p>A subscription has been cancelled.</p><p><strong>Customer Details:</strong></p><ul><li>Name: {{customerName}}</li><li>Email: {{customerEmail}}</li></ul><p><strong>Subscription Details:</strong></p><ul><li>Plan: {{subscriptionName}}</li><li>End Date: {{endDate}}</li></ul>"
      }
    ]
  },
  {
    "name": "Subscription Reactivated - Customer",
    "description": "Sent to customer when they reactivate their subscription",
    "variables": [
      "customerName",
      "subscriptionName"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "subscription_reactivated_customer",
    "translations": [
      {
        "language": "de",
        "subject": "Abonnement Reaktiviert!",
        "htmlContent": "<h2>Willkommen zurück, {{customerName}}!</h2><p>Tolle Nachrichten! Ihr {{subscriptionName}} Abonnement wurde erfolgreich reaktiviert.</p><p>Ihr Abonnement wird wie zuvor fortgesetzt und Sie erhalten weiterhin Ihre monatlichen Credits.</p><p>Vielen Dank, dass Sie bei uns bleiben!</p><p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "en",
        "subject": "Subscription Reactivated!",
        "htmlContent": "<h2>Welcome Back, {{customerName}}!</h2><p>Great news! Your {{subscriptionName}} subscription has been successfully reactivated.</p><p>Your subscription will continue as before, and you will keep receiving your monthly credits.</p><p>Thank you for staying with us!</p>"
      },
      {
        "language": "fr",
        "subject": "Abonnement Réactivé!",
        "htmlContent": "<h2>Bienvenue de retour, {{customerName}}!</h2><p>Bonne nouvelle! Votre abonnement {{subscriptionName}} a été réactivé avec succès.</p><p>Votre abonnement continuera comme avant et vous continuerez à recevoir vos crédits mensuels.</p><p>Merci de rester avec nous!</p><p>Cordialement,<br>L'équipe HP Chiptuningfiles</p>"
      },
      {
        "language": "hr",
        "subject": "Pretplata Ponovno Aktivirana!",
        "htmlContent": "<h2>Dobrodošli natrag, {{customerName}}!</h2><p>Sjajne vijesti! Vaša {{subscriptionName}} pretplata je uspješno ponovno aktivirana.</p><p>Vaša pretplata će se nastaviti kao i prije te ćete nastaviti primati svoje mjesečne kredite.</p><p>Hvala vam što ostajete s nama!</p><p>S poštovanjem,<br>HP Chiptuningfiles Tim</p>"
      },
      {
        "language": "nl",
        "subject": "Abonnement Opnieuw Geactiveerd!",
        "htmlContent": "<h2>Welkom terug, {{customerName}}!</h2><p>Geweldig nieuws! Uw {{subscriptionName}} abonnement is succesvol opnieuw geactiveerd.</p><p>Uw abonnement gaat verder zoals voorheen en u blijft uw maandelijkse credits ontvangen.</p><p>Bedankt dat u bij ons blijft!</p><p>Met vriendelijke groet,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "sr",
        "subject": "Претплата Поново Активирана!",
        "htmlContent": "<h2>Добродошли назад, {{customerName}}!</h2><p>Сјајне вести! Ваша {{subscriptionName}} претплата је успешно поново активирана.</p><p>Ваша претплата ће се наставити као и раније и наставићете да примате своје месечне кредите.</p><p>Хвала вам што остајете са нама!</p><p>С поштовањем,<br>HP Chiptuningfiles Тим</p>"
      },
      {
        "language": "tr",
        "subject": "Abonelik Yeniden Etkinleştirildi!",
        "htmlContent": "<h2>Tekrar hoş geldiniz, {{customerName}}!</h2><p>Harika haberler! {{subscriptionName}} aboneliğiniz başarıyla yeniden etkinleştirildi.</p><p>Aboneliğiniz eskisi gibi devam edecek ve aylık kredilerinizi almaya devam edeceksiniz.</p><p>Bizimle kaldığınız için teşekkürler!</p><p>Saygılarımızla,<br>HP Chiptuningfiles Ekibi</p>"
      }
    ]
  },
  {
    "name": "Subscription Reactivated - Admin",
    "description": "Sent to admin when a customer reactivates their subscription",
    "variables": [
      "customerName",
      "customerEmail",
      "subscriptionName"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "subscription_reactivated_admin",
    "translations": [
      {
        "language": "en",
        "subject": "Subscription Reactivated: {{customerName}} - {{subscriptionName}}",
        "htmlContent": "<h2>Subscription Reactivation Alert</h2><p>A subscription has been reactivated.</p><p><strong>Customer Details:</strong></p><ul><li>Name: {{customerName}}</li><li>Email: {{customerEmail}}</li></ul><p><strong>Subscription Details:</strong></p><ul><li>Plan: {{subscriptionName}}</li></ul>"
      }
    ]
  },
  {
    "name": "Welcome Email",
    "description": "Sent to new customers after registration",
    "variables": [
      "customerName",
      "loginUrl"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "welcome_customer",
    "translations": [
      {
        "language": "de",
        "subject": "Willkommen bei HP Chiptuningfiles!",
        "htmlContent": "<h2>Willkommen {{customerName}}!</h2><p>Vielen Dank für Ihre Registrierung bei HP Chiptuningfiles.</p><p>Ihr Konto wurde erstellt und Sie können jetzt unsere Premium-Tuning-Dateidienste nutzen.</p><p><a href=\"{{loginUrl}}\" style=\"display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;\">Zu Ihrem Konto anmelden</a></p><p>Bei Fragen steht Ihnen unser Support-Team gerne zur Verfügung.</p><p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "en",
        "subject": "Welcome to HP Chiptuningfiles!",
        "htmlContent": "<h2>Welcome {{customerName}}!</h2><p>Thank you for registering with HP Chiptuningfiles.</p><p>Your account has been created and you can now start using our premium tuning file services.</p><p><a href=\"{{loginUrl}}\" style=\"display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;\">Login to Your Account</a></p><p>If you have any questions, our support team is here to help.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "fr",
        "subject": "Bienvenue chez HP Chiptuningfiles!",
        "htmlContent": "<h2>Bienvenue {{customerName}}!</h2><p>Merci de vous être inscrit chez HP Chiptuningfiles.</p><p>Votre compte a été créé et vous pouvez maintenant utiliser nos services de fichiers de reprogrammation premium.</p><p><a href=\"{{loginUrl}}\" style=\"display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;\">Connectez-vous à votre compte</a></p><p>Si vous avez des questions, notre équipe support est là pour vous aider.</p><p>Cordialement,<br>L'équipe HP Chiptuningfiles</p>"
      },
      {
        "language": "hr",
        "subject": "Dobrodošli u HP Chiptuningfiles!",
        "htmlContent": "<h2>Dobrodošli {{customerName}}!</h2><p>Hvala vam na registraciji kod HP Chiptuningfiles.</p><p>Vaš račun je kreiran i sada možete koristiti naše premium usluge tuning datoteka.</p><p><a href=\"{{loginUrl}}\" style=\"display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;\">Prijavite se na svoj račun</a></p><p>Ako imate pitanja, naš tim za podršku je tu da vam pomogne.</p><p>S poštovanjem,<br>HP Chiptuningfiles Tim</p>"
      },
      {
        "language": "nl",
        "subject": "Welkom bij HP Chiptuningfiles!",
        "htmlContent": "<h2>Welkom {{customerName}}!</h2><p>Bedankt voor uw registratie bij HP Chiptuningfiles.</p><p>Uw account is aangemaakt en u kunt nu gebruik maken van onze premium chiptuning bestandsservice.</p><p><a href=\"{{loginUrl}}\" style=\"display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;\">Inloggen op uw account</a></p><p>Heeft u vragen? Ons supportteam staat voor u klaar.</p><p>Met vriendelijke groet,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "sr",
        "subject": "Добродошли у HP Chiptuningfiles!",
        "htmlContent": "<h2>Добродошли {{customerName}}!</h2><p>Хвала вам што сте се регистровали код HP Chiptuningfiles.</p><p>Ваш налог је креиран и сада можете користити наше премиум услуге тунинг датотека.</p><p><a href=\"{{loginUrl}}\" style=\"display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;\">Пријавите се на свој налог</a></p><p>Ако имате питања, наш тим за подршку је ту да вам помогне.</p><p>С поштовањем,<br>HP Chiptuningfiles Тим</p>"
      },
      {
        "language": "tr",
        "subject": "HP Chiptuningfiles'e Hoş Geldiniz!",
        "htmlContent": "<h2>Hoş geldiniz {{customerName}}!</h2><p>HP Chiptuningfiles'e kayıt olduğunuz için teşekkür ederiz.</p><p>Hesabınız oluşturuldu ve artık premium tuning dosya hizmetlerimizi kullanmaya başlayabilirsiniz.</p><p><a href=\"{{loginUrl}}\" style=\"display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;\">Hesabınıza Giriş Yapın</a></p><p>Sorularınız varsa, destek ekibimiz size yardımcı olmak için burada.</p><p>Saygılarımızla,<br>HP Chiptuningfiles Ekibi</p>"
      }
    ]
  },
  {
    "name": "Order Placed - Customer",
    "description": "Confirmation sent to customer when they submit a file order",
    "variables": [
      "customerName",
      "orderId",
      "vehicleMake",
      "vehicleModel",
      "engine",
      "ecuType",
      "creditsUsed"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "order_placed_customer",
    "translations": [
      {
        "language": "de",
        "subject": "Bestellung #{{orderId}} Bestätigt - {{vehicleMake}} {{vehicleModel}}",
        "htmlContent": "<h2>Vielen Dank für Ihre Bestellung, {{customerName}}!</h2><p>Ihre Tuning-Datei-Anfrage wurde erhalten und wird bearbeitet.</p><p><strong>Bestelldetails:</strong></p><ul><li>Bestellnummer: #{{orderId}}</li><li>Fahrzeug: {{vehicleMake}} {{vehicleModel}}</li><li>Motor: {{engine}}</li><li>Steuergerät: {{ecuType}}</li><li>Verwendete Credits: {{creditsUsed}}</li></ul><p>Wir benachrichtigen Sie, sobald Ihre Datei zum Download bereit ist.</p><p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "en",
        "subject": "Order #{{orderId}} Confirmed - {{vehicleMake}} {{vehicleModel}}",
        "htmlContent": "<h2>Thank you for your order, {{customerName}}!</h2><p>Your tuning file request has been received and is being processed.</p><p><strong>Order Details:</strong></p><ul><li>Order ID: #{{orderId}}</li><li>Vehicle: {{vehicleMake}} {{vehicleModel}}</li><li>Engine: {{engine}}</li><li>ECU Type: {{ecuType}}</li><li>Credits Used: {{creditsUsed}}</li></ul><p>We will notify you as soon as your file is ready for download.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "fr",
        "subject": "Commande #{{orderId}} Confirmée - {{vehicleMake}} {{vehicleModel}}",
        "htmlContent": "<h2>Merci pour votre commande, {{customerName}}!</h2><p>Votre demande de fichier de reprogrammation a été reçue et est en cours de traitement.</p><p><strong>Détails de la commande:</strong></p><ul><li>Numéro de commande: #{{orderId}}</li><li>Véhicule: {{vehicleMake}} {{vehicleModel}}</li><li>Moteur: {{engine}}</li><li>Type ECU: {{ecuType}}</li><li>Crédits utilisés: {{creditsUsed}}</li></ul><p>Nous vous informerons dès que votre fichier sera prêt à télécharger.</p><p>Cordialement,<br>L'équipe HP Chiptuningfiles</p>"
      },
      {
        "language": "hr",
        "subject": "Narudžba #{{orderId}} Potvrđena - {{vehicleMake}} {{vehicleModel}}",
        "htmlContent": "<h2>Hvala vam na narudžbi, {{customerName}}!</h2><p>Vaš zahtjev za tuning datoteku je primljen i obrađuje se.</p><p><strong>Detalji narudžbe:</strong></p><ul><li>Broj narudžbe: #{{orderId}}</li><li>Vozilo: {{vehicleMake}} {{vehicleModel}}</li><li>Motor: {{engine}}</li><li>ECU tip: {{ecuType}}</li><li>Iskorišteni krediti: {{creditsUsed}}</li></ul><p>Obavijestit ćemo vas čim vaša datoteka bude spremna za preuzimanje.</p><p>S poštovanjem,<br>HP Chiptuningfiles Tim</p>"
      },
      {
        "language": "nl",
        "subject": "Bestelling #{{orderId}} Bevestigd - {{vehicleMake}} {{vehicleModel}}",
        "htmlContent": "<h2>Bedankt voor uw bestelling, {{customerName}}!</h2><p>Uw tuning bestandsaanvraag is ontvangen en wordt verwerkt.</p><p><strong>Bestelgegevens:</strong></p><ul><li>Bestelnummer: #{{orderId}}</li><li>Voertuig: {{vehicleMake}} {{vehicleModel}}</li><li>Motor: {{engine}}</li><li>ECU Type: {{ecuType}}</li><li>Gebruikte credits: {{creditsUsed}}</li></ul><p>We stellen u op de hoogte zodra uw bestand klaar is om te downloaden.</p><p>Met vriendelijke groet,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "sr",
        "subject": "Поруџбина #{{orderId}} Потврђена - {{vehicleMake}} {{vehicleModel}}",
        "htmlContent": "<h2>Хвала вам на поруџбини, {{customerName}}!</h2><p>Ваш захтев за тунинг датотеку је примљен и обрађује се.</p><p><strong>Детаљи поруџбине:</strong></p><ul><li>Број поруџбине: #{{orderId}}</li><li>Возило: {{vehicleMake}} {{vehicleModel}}</li><li>Мотор: {{engine}}</li><li>ЕЦУ тип: {{ecuType}}</li><li>Искоришћени кредити: {{creditsUsed}}</li></ul><p>Обавестићемо вас чим ваша датотека буде спремна за преузимање.</p><p>С поштовањем,<br>HP Chiptuningfiles Тим</p>"
      },
      {
        "language": "tr",
        "subject": "Sipariş #{{orderId}} Onaylandı - {{vehicleMake}} {{vehicleModel}}",
        "htmlContent": "<h2>Siparişiniz için teşekkürler, {{customerName}}!</h2><p>Tuning dosyası talebiniz alındı ve işleniyor.</p><p><strong>Sipariş Detayları:</strong></p><ul><li>Sipariş No: #{{orderId}}</li><li>Araç: {{vehicleMake}} {{vehicleModel}}</li><li>Motor: {{engine}}</li><li>ECU Tipi: {{ecuType}}</li><li>Kullanılan Kredi: {{creditsUsed}}</li></ul><p>Dosyanız indirilmeye hazır olduğunda sizi bilgilendireceğiz.</p><p>Saygılarımızla,<br>HP Chiptuningfiles Ekibi</p>"
      }
    ]
  },
  {
    "name": "Order Completed - Customer",
    "description": "Sent to customer when their tuning file is ready",
    "variables": [
      "customerName",
      "orderId",
      "vehicleMake",
      "vehicleModel",
      "downloadUrl"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "order_completed_customer",
    "translations": [
      {
        "language": "de",
        "subject": "Ihre Tuning-Datei ist Fertig! Bestellung #{{orderId}}",
        "htmlContent": "<h2>Gute Nachrichten, {{customerName}}!</h2><p>Ihre Tuning-Datei für <strong>{{vehicleMake}} {{vehicleModel}}</strong> steht zum Download bereit.</p><p><a href=\"{{downloadUrl}}\" style=\"display: inline-block; background-color: #22c55e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;\">Datei herunterladen</a></p><p>Vielen Dank, dass Sie sich für HP Chiptuningfiles entschieden haben!</p><p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "en",
        "subject": "Your Tuning File is Ready! Order #{{orderId}}",
        "htmlContent": "<h2>Great news, {{customerName}}!</h2><p>Your tuning file for <strong>{{vehicleMake}} {{vehicleModel}}</strong> is ready for download.</p><p><a href=\"{{downloadUrl}}\" style=\"display: inline-block; background-color: #22c55e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;\">Download Your File</a></p><p>Thank you for choosing HP Chiptuningfiles!</p><p>Best regards,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "fr",
        "subject": "Votre Fichier de Reprogrammation est Prêt! Commande #{{orderId}}",
        "htmlContent": "<h2>Bonne nouvelle, {{customerName}}!</h2><p>Votre fichier de reprogrammation pour <strong>{{vehicleMake}} {{vehicleModel}}</strong> est prêt à télécharger.</p><p><a href=\"{{downloadUrl}}\" style=\"display: inline-block; background-color: #22c55e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;\">Télécharger Votre Fichier</a></p><p>Merci d'avoir choisi HP Chiptuningfiles!</p><p>Cordialement,<br>L'équipe HP Chiptuningfiles</p>"
      },
      {
        "language": "hr",
        "subject": "Vaša Tuning Datoteka je Spremna! Narudžba #{{orderId}}",
        "htmlContent": "<h2>Sjajne vijesti, {{customerName}}!</h2><p>Vaša tuning datoteka za <strong>{{vehicleMake}} {{vehicleModel}}</strong> je spremna za preuzimanje.</p><p><a href=\"{{downloadUrl}}\" style=\"display: inline-block; background-color: #22c55e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;\">Preuzmite Vašu Datoteku</a></p><p>Hvala vam što ste odabrali HP Chiptuningfiles!</p><p>S poštovanjem,<br>HP Chiptuningfiles Tim</p>"
      },
      {
        "language": "nl",
        "subject": "Uw Tuning Bestand is Klaar! Bestelling #{{orderId}}",
        "htmlContent": "<h2>Goed nieuws, {{customerName}}!</h2><p>Uw tuning bestand voor <strong>{{vehicleMake}} {{vehicleModel}}</strong> is klaar om te downloaden.</p><p><a href=\"{{downloadUrl}}\" style=\"display: inline-block; background-color: #22c55e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;\">Download Uw Bestand</a></p><p>Bedankt dat u voor HP Chiptuningfiles heeft gekozen!</p><p>Met vriendelijke groet,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "sr",
        "subject": "Ваша Тунинг Датотека је Спремна! Поруџбина #{{orderId}}",
        "htmlContent": "<h2>Сјајне вести, {{customerName}}!</h2><p>Ваша тунинг датотека за <strong>{{vehicleMake}} {{vehicleModel}}</strong> је спремна за преузимање.</p><p><a href=\"{{downloadUrl}}\" style=\"display: inline-block; background-color: #22c55e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;\">Преузмите Вашу Датотеку</a></p><p>Хвала вам што сте одабрали HP Chiptuningfiles!</p><p>С поштовањем,<br>HP Chiptuningfiles Тим</p>"
      },
      {
        "language": "tr",
        "subject": "Tuning Dosyanız Hazır! Sipariş #{{orderId}}",
        "htmlContent": "<h2>Harika haberler, {{customerName}}!</h2><p><strong>{{vehicleMake}} {{vehicleModel}}</strong> için tuning dosyanız indirmeye hazır.</p><p><a href=\"{{downloadUrl}}\" style=\"display: inline-block; background-color: #22c55e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;\">Dosyanızı İndirin</a></p><p>HP Chiptuningfiles'i tercih ettiğiniz için teşekkürler!</p><p>Saygılarımızla,<br>HP Chiptuningfiles Ekibi</p>"
      }
    ]
  },
  {
    "name": "Order Completed - Admin",
    "description": "Notification to admin when an order is marked as completed",
    "variables": [
      "orderId",
      "customerName",
      "customerEmail",
      "vehicleMake",
      "vehicleModel"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "order_completed_admin",
    "translations": [
      {
        "language": "en",
        "subject": "Order #{{orderId}} Completed - {{vehicleMake}} {{vehicleModel}}",
        "htmlContent": "<h2>Order Completed</h2><p>Order #{{orderId}} has been marked as completed.</p><p><strong>Customer:</strong> {{customerName}} ({{customerEmail}})</p><p><strong>Vehicle:</strong> {{vehicleMake}} {{vehicleModel}}</p><p>The customer has been notified that their file is ready for download.</p>"
      }
    ]
  },
  {
    "name": "Credit Purchase - Customer",
    "description": "Confirmation sent to customer after purchasing credits (includes invoice)",
    "variables": [
      "customerName",
      "creditsAdded",
      "amountPaid",
      "tuningGroupName",
      "newBalance"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "credit_purchase_customer",
    "translations": [
      {
        "language": "de",
        "subject": "Kreditkauf Bestätigung - {{creditsAdded}} Credits",
        "htmlContent": "<h2>Vielen Dank für Ihren Kauf, {{customerName}}!</h2><p>Ihr Kreditkauf wurde erfolgreich verarbeitet.</p><p><strong>Kaufdetails:</strong></p><ul><li>Gekaufte Credits: {{creditsAdded}}</li><li>Bezahlter Betrag: €{{amountPaid}}</li><li>Paket: {{tuningGroupName}}</li><li>Neues Guthaben: {{newBalance}} Credits</li></ul><p>Ihre Credits wurden Ihrem Konto hinzugefügt und sind einsatzbereit.</p><p>Ihre Rechnung wird separat versandt.</p><p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "en",
        "subject": "Credit Purchase Confirmation - {{creditsAdded}} Credits",
        "htmlContent": "<h2>Thank you for your purchase, {{customerName}}!</h2><p>Your credit purchase has been processed successfully.</p><p><strong>Purchase Details:</strong></p><ul><li>Credits Purchased: {{creditsAdded}}</li><li>Amount Paid: €{{amountPaid}}</li><li>Package: {{tuningGroupName}}</li><li>New Balance: {{newBalance}} credits</li></ul><p>Your credits have been added to your account and are ready to use.</p><p>Your invoice will be sent separately.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "fr",
        "subject": "Confirmation d'Achat de Crédits - {{creditsAdded}} Crédits",
        "htmlContent": "<h2>Merci pour votre achat, {{customerName}}!</h2><p>Votre achat de crédits a été traité avec succès.</p><p><strong>Détails de l'achat:</strong></p><ul><li>Crédits achetés: {{creditsAdded}}</li><li>Montant payé: €{{amountPaid}}</li><li>Forfait: {{tuningGroupName}}</li><li>Nouveau solde: {{newBalance}} crédits</li></ul><p>Vos crédits ont été ajoutés à votre compte et sont prêts à être utilisés.</p><p>Votre facture sera envoyée séparément.</p><p>Cordialement,<br>L'équipe HP Chiptuningfiles</p>"
      },
      {
        "language": "hr",
        "subject": "Potvrda Kupnje Kredita - {{creditsAdded}} Kredita",
        "htmlContent": "<h2>Hvala vam na kupnji, {{customerName}}!</h2><p>Vaša kupnja kredita je uspješno obrađena.</p><p><strong>Detalji kupnje:</strong></p><ul><li>Kupljeni krediti: {{creditsAdded}}</li><li>Plaćeni iznos: €{{amountPaid}}</li><li>Paket: {{tuningGroupName}}</li><li>Novi saldo: {{newBalance}} kredita</li></ul><p>Vaši krediti su dodani na vaš račun i spremni su za korištenje.</p><p>Vaš račun će biti poslan zasebno.</p><p>S poštovanjem,<br>HP Chiptuningfiles Tim</p>"
      },
      {
        "language": "nl",
        "subject": "Creditaankoop Bevestiging - {{creditsAdded}} Credits",
        "htmlContent": "<h2>Bedankt voor uw aankoop, {{customerName}}!</h2><p>Uw creditaankoop is succesvol verwerkt.</p><p><strong>Aankoopgegevens:</strong></p><ul><li>Gekochte credits: {{creditsAdded}}</li><li>Betaald bedrag: €{{amountPaid}}</li><li>Pakket: {{tuningGroupName}}</li><li>Nieuw saldo: {{newBalance}} credits</li></ul><p>Uw credits zijn toegevoegd aan uw account en klaar voor gebruik.</p><p>Uw factuur wordt apart verstuurd.</p><p>Met vriendelijke groet,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "sr",
        "subject": "Потврда Куповине Кредита - {{creditsAdded}} Кредита",
        "htmlContent": "<h2>Хвала вам на куповини, {{customerName}}!</h2><p>Ваша куповина кредита је успешно обрађена.</p><p><strong>Детаљи куповине:</strong></p><ul><li>Купљени кредити: {{creditsAdded}}</li><li>Плаћени износ: €{{amountPaid}}</li><li>Пакет: {{tuningGroupName}}</li><li>Нови салдо: {{newBalance}} кредита</li></ul><p>Ваши кредити су додати на ваш рачун и спремни су за коришћење.</p><p>Ваш рачун ће бити послат посебно.</p><p>С поштовањем,<br>HP Chiptuningfiles Тим</p>"
      },
      {
        "language": "tr",
        "subject": "Kredi Satın Alma Onayı - {{creditsAdded}} Kredi",
        "htmlContent": "<h2>Satın alımınız için teşekkürler, {{customerName}}!</h2><p>Kredi satın alımınız başarıyla işlendi.</p><p><strong>Satın Alma Detayları:</strong></p><ul><li>Satın Alınan Kredi: {{creditsAdded}}</li><li>Ödenen Tutar: €{{amountPaid}}</li><li>Paket: {{tuningGroupName}}</li><li>Yeni Bakiye: {{newBalance}} kredi</li></ul><p>Kredileriniz hesabınıza eklendi ve kullanıma hazır.</p><p>Faturanız ayrı olarak gönderilecektir.</p><p>Saygılarımızla,<br>HP Chiptuningfiles Ekibi</p>"
      }
    ]
  },
  {
    "name": "Credit Purchase - Admin",
    "description": "Notification to admin when customer purchases credits",
    "variables": [
      "customerName",
      "customerEmail",
      "creditsAdded",
      "amountPaid",
      "tuningGroupName",
      "newBalance"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "credit_purchase_admin",
    "translations": [
      {
        "language": "en",
        "subject": "Credit Purchase: {{customerName}} - {{creditsAdded}} Credits",
        "htmlContent": "<h2>New Credit Purchase</h2><p>A customer has purchased credits.</p><p><strong>Customer:</strong> {{customerName}} ({{customerEmail}})</p><p><strong>Details:</strong></p><ul><li>Credits Purchased: {{creditsAdded}}</li><li>Amount Paid: €{{amountPaid}}</li><li>Package: {{tuningGroupName}}</li><li>New Balance: {{newBalance}} credits</li></ul>"
      }
    ]
  },
  {
    "name": "Ticket Created - Customer",
    "description": "Confirmation sent to customer when they create a support ticket",
    "variables": [
      "customerName",
      "ticketId",
      "ticketSubject"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "ticket_created_customer",
    "translations": [
      {
        "language": "de",
        "subject": "Support-Ticket #{{ticketId}} Erstellt",
        "htmlContent": "<h2>Vielen Dank für Ihre Anfrage, {{customerName}}!</h2><p>Ihr Support-Ticket wurde erstellt und unser Team wird so schnell wie möglich antworten.</p><p><strong>Ticket-Details:</strong></p><ul><li>Ticket-ID: #{{ticketId}}</li><li>Betreff: {{ticketSubject}}</li></ul><p>Sie erhalten eine Benachrichtigung, wenn wir auf Ihr Ticket antworten.</p><p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Support-Team</p>"
      },
      {
        "language": "en",
        "subject": "Support Ticket #{{ticketId}} Created",
        "htmlContent": "<h2>Thank you for contacting us, {{customerName}}!</h2><p>Your support ticket has been created and our team will respond as soon as possible.</p><p><strong>Ticket Details:</strong></p><ul><li>Ticket ID: #{{ticketId}}</li><li>Subject: {{ticketSubject}}</li></ul><p>You will receive a notification when we reply to your ticket.</p><p>Best regards,<br>HP Chiptuningfiles Support Team</p>"
      },
      {
        "language": "fr",
        "subject": "Ticket de Support #{{ticketId}} Créé",
        "htmlContent": "<h2>Merci de nous avoir contactés, {{customerName}}!</h2><p>Votre ticket de support a été créé et notre équipe vous répondra dès que possible.</p><p><strong>Détails du ticket:</strong></p><ul><li>ID du ticket: #{{ticketId}}</li><li>Sujet: {{ticketSubject}}</li></ul><p>Vous recevrez une notification lorsque nous répondrons à votre ticket.</p><p>Cordialement,<br>L'équipe de support HP Chiptuningfiles</p>"
      },
      {
        "language": "hr",
        "subject": "Tiket Podrške #{{ticketId}} Kreiran",
        "htmlContent": "<h2>Hvala vam što ste nas kontaktirali, {{customerName}}!</h2><p>Vaš tiket podrške je kreiran i naš tim će odgovoriti što je prije moguće.</p><p><strong>Detalji tiketa:</strong></p><ul><li>ID tiketa: #{{ticketId}}</li><li>Predmet: {{ticketSubject}}</li></ul><p>Primit ćete obavijest kada odgovorimo na vaš tiket.</p><p>S poštovanjem,<br>HP Chiptuningfiles Tim za podršku</p>"
      },
      {
        "language": "nl",
        "subject": "Supportticket #{{ticketId}} Aangemaakt",
        "htmlContent": "<h2>Bedankt voor uw bericht, {{customerName}}!</h2><p>Uw supportticket is aangemaakt en ons team zal zo snel mogelijk reageren.</p><p><strong>Ticketgegevens:</strong></p><ul><li>Ticket ID: #{{ticketId}}</li><li>Onderwerp: {{ticketSubject}}</li></ul><p>U ontvangt een melding wanneer wij op uw ticket reageren.</p><p>Met vriendelijke groet,<br>HP Chiptuningfiles Supportteam</p>"
      },
      {
        "language": "sr",
        "subject": "Тикет Подршке #{{ticketId}} Креиран",
        "htmlContent": "<h2>Хвала вам што сте нас контактирали, {{customerName}}!</h2><p>Ваш тикет подршке је креиран и наш тим ће одговорити што је пре могуће.</p><p><strong>Детаљи тикета:</strong></p><ul><li>ИД тикета: #{{ticketId}}</li><li>Предмет: {{ticketSubject}}</li></ul><p>Примићете обавештење када одговоримо на ваш тикет.</p><p>С поштовањем,<br>HP Chiptuningfiles Тим за подршку</p>"
      },
      {
        "language": "tr",
        "subject": "Destek Talebi #{{ticketId}} Oluşturuldu",
        "htmlContent": "<h2>Bizimle iletişime geçtiğiniz için teşekkürler, {{customerName}}!</h2><p>Destek talebiniz oluşturuldu ve ekibimiz en kısa sürede yanıt verecektir.</p><p><strong>Talep Detayları:</strong></p><ul><li>Talep ID: #{{ticketId}}</li><li>Konu: {{ticketSubject}}</li></ul><p>Talebinize yanıt verildiğinde bir bildirim alacaksınız.</p><p>Saygılarımızla,<br>HP Chiptuningfiles Destek Ekibi</p>"
      }
    ]
  },
  {
    "name": "Ticket Created - Admin",
    "description": "Notification to admin when a new support ticket is created",
    "variables": [
      "customerName",
      "customerEmail",
      "ticketId",
      "ticketSubject",
      "message"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "ticket_created_admin",
    "translations": [
      {
        "language": "en",
        "subject": "New Support Ticket #{{ticketId}} - {{customerName}}",
        "htmlContent": "<h2>New Support Ticket</h2><p>A new support ticket has been created.</p><p><strong>Customer:</strong> {{customerName}} ({{customerEmail}})</p><p><strong>Ticket ID:</strong> #{{ticketId}}</p><p><strong>Subject:</strong> {{ticketSubject}}</p><p><strong>Message:</strong></p><div style=\"background: #f5f5f5; padding: 15px; border-radius: 4px;\">{{message}}</div>"
      }
    ]
  },
  {
    "name": "Ticket Reply - Customer",
    "description": "Sent to customer when admin replies to their ticket",
    "variables": [
      "customerName",
      "ticketId",
      "ticketSubject",
      "replyMessage"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "ticket_updated_customer",
    "translations": [
      {
        "language": "de",
        "subject": "Neue Antwort auf Ticket #{{ticketId}} - {{ticketSubject}}",
        "htmlContent": "<h2>Neue Antwort, {{customerName}}!</h2><p>Wir haben auf Ihr Support-Ticket geantwortet.</p><p><strong>Ticket-ID:</strong> #{{ticketId}}</p><p><strong>Betreff:</strong> {{ticketSubject}}</p><p><strong>Antwort:</strong></p><div style=\"background: #f5f5f5; padding: 15px; border-radius: 4px;\">{{replyMessage}}</div><p>Sie können dieses Ticket in Ihrem Dashboard anzeigen und beantworten.</p><p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Support-Team</p>"
      },
      {
        "language": "en",
        "subject": "New Reply on Ticket #{{ticketId}} - {{ticketSubject}}",
        "htmlContent": "<h2>New Reply, {{customerName}}!</h2><p>We have replied to your support ticket.</p><p><strong>Ticket ID:</strong> #{{ticketId}}</p><p><strong>Subject:</strong> {{ticketSubject}}</p><p><strong>Reply:</strong></p><div style=\"background: #f5f5f5; padding: 15px; border-radius: 4px;\">{{replyMessage}}</div><p>You can view and respond to this ticket in your dashboard.</p><p>Best regards,<br>HP Chiptuningfiles Support Team</p>"
      },
      {
        "language": "fr",
        "subject": "Nouvelle Réponse sur le Ticket #{{ticketId}} - {{ticketSubject}}",
        "htmlContent": "<h2>Nouvelle réponse, {{customerName}}!</h2><p>Nous avons répondu à votre ticket de support.</p><p><strong>ID du ticket:</strong> #{{ticketId}}</p><p><strong>Sujet:</strong> {{ticketSubject}}</p><p><strong>Réponse:</strong></p><div style=\"background: #f5f5f5; padding: 15px; border-radius: 4px;\">{{replyMessage}}</div><p>Vous pouvez consulter et répondre à ce ticket dans votre tableau de bord.</p><p>Cordialement,<br>L'équipe de support HP Chiptuningfiles</p>"
      },
      {
        "language": "hr",
        "subject": "Novi Odgovor na Tiket #{{ticketId}} - {{ticketSubject}}",
        "htmlContent": "<h2>Novi odgovor, {{customerName}}!</h2><p>Odgovorili smo na vaš tiket podrške.</p><p><strong>ID tiketa:</strong> #{{ticketId}}</p><p><strong>Predmet:</strong> {{ticketSubject}}</p><p><strong>Odgovor:</strong></p><div style=\"background: #f5f5f5; padding: 15px; border-radius: 4px;\">{{replyMessage}}</div><p>Ovaj tiket možete pregledati i odgovoriti na njega u svojoj kontrolnoj ploči.</p><p>S poštovanjem,<br>HP Chiptuningfiles Tim za podršku</p>"
      },
      {
        "language": "nl",
        "subject": "Nieuw Antwoord op Ticket #{{ticketId}} - {{ticketSubject}}",
        "htmlContent": "<h2>Nieuw antwoord, {{customerName}}!</h2><p>We hebben gereageerd op uw supportticket.</p><p><strong>Ticket ID:</strong> #{{ticketId}}</p><p><strong>Onderwerp:</strong> {{ticketSubject}}</p><p><strong>Antwoord:</strong></p><div style=\"background: #f5f5f5; padding: 15px; border-radius: 4px;\">{{replyMessage}}</div><p>U kunt dit ticket bekijken en beantwoorden in uw dashboard.</p><p>Met vriendelijke groet,<br>HP Chiptuningfiles Supportteam</p>"
      },
      {
        "language": "sr",
        "subject": "Нови Одговор на Тикет #{{ticketId}} - {{ticketSubject}}",
        "htmlContent": "<h2>Нови одговор, {{customerName}}!</h2><p>Одговорили смо на ваш тикет подршке.</p><p><strong>ИД тикета:</strong> #{{ticketId}}</p><p><strong>Предмет:</strong> {{ticketSubject}}</p><p><strong>Одговор:</strong></p><div style=\"background: #f5f5f5; padding: 15px; border-radius: 4px;\">{{replyMessage}}</div><p>Овај тикет можете прегледати и одговорити на њега у својој контролној табли.</p><p>С поштовањем,<br>HP Chiptuningfiles Тим за подршку</p>"
      },
      {
        "language": "tr",
        "subject": "Talep #{{ticketId}} için Yeni Yanıt - {{ticketSubject}}",
        "htmlContent": "<h2>Yeni yanıt, {{customerName}}!</h2><p>Destek talebinize yanıt verdik.</p><p><strong>Talep ID:</strong> #{{ticketId}}</p><p><strong>Konu:</strong> {{ticketSubject}}</p><p><strong>Yanıt:</strong></p><div style=\"background: #f5f5f5; padding: 15px; border-radius: 4px;\">{{replyMessage}}</div><p>Bu talebi kontrol panelinizden görüntüleyebilir ve yanıtlayabilirsiniz.</p><p>Saygılarımızla,<br>HP Chiptuningfiles Destek Ekibi</p>"
      }
    ]
  },
  {
    "name": "Password Reset",
    "description": "Password reset email with reset link",
    "variables": [
      "customerName",
      "resetLink",
      "expiryTime"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "password_reset",
    "translations": [
      {
        "language": "de",
        "subject": "Passwort-Zurücksetzung Angefordert",
        "htmlContent": "<h2>Passwort-Zurücksetzung Angefordert</h2><p>Hallo {{customerName}},</p><p>Wir haben eine Anfrage zum Zurücksetzen Ihres Passworts erhalten. Klicken Sie auf die Schaltfläche unten, um ein neues Passwort zu erstellen:</p><p><a href=\"{{resetLink}}\" style=\"display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;\">Passwort Zurücksetzen</a></p><p>Dieser Link läuft in {{expiryTime}} ab.</p><p>Wenn Sie keine Passwort-Zurücksetzung angefordert haben, ignorieren Sie bitte diese E-Mail.</p><p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "en",
        "subject": "Password Reset Request",
        "htmlContent": "<h2>Password Reset Request</h2><p>Hello {{customerName}},</p><p>We received a request to reset your password. Click the button below to create a new password:</p><p><a href=\"{{resetLink}}\" style=\"display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;\">Reset Password</a></p><p>This link will expire in {{expiryTime}}.</p><p>If you did not request a password reset, please ignore this email.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "fr",
        "subject": "Demande de Réinitialisation de Mot de Passe",
        "htmlContent": "<h2>Demande de Réinitialisation de Mot de Passe</h2><p>Bonjour {{customerName}},</p><p>Nous avons reçu une demande de réinitialisation de votre mot de passe. Cliquez sur le bouton ci-dessous pour créer un nouveau mot de passe:</p><p><a href=\"{{resetLink}}\" style=\"display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;\">Réinitialiser le Mot de Passe</a></p><p>Ce lien expirera dans {{expiryTime}}.</p><p>Si vous n'avez pas demandé de réinitialisation de mot de passe, veuillez ignorer cet email.</p><p>Cordialement,<br>L'équipe HP Chiptuningfiles</p>"
      },
      {
        "language": "hr",
        "subject": "Zahtjev za Resetiranje Lozinke",
        "htmlContent": "<h2>Zahtjev za Resetiranje Lozinke</h2><p>Pozdrav {{customerName}},</p><p>Primili smo zahtjev za resetiranje vaše lozinke. Kliknite na gumb ispod kako biste kreirali novu lozinku:</p><p><a href=\"{{resetLink}}\" style=\"display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;\">Resetiraj Lozinku</a></p><p>Ova poveznica istječe za {{expiryTime}}.</p><p>Ako niste zatražili resetiranje lozinke, molimo ignorirajte ovu e-poštu.</p><p>S poštovanjem,<br>HP Chiptuningfiles Tim</p>"
      },
      {
        "language": "nl",
        "subject": "Wachtwoord Reset Aanvraag",
        "htmlContent": "<h2>Wachtwoord Reset Aanvraag</h2><p>Hallo {{customerName}},</p><p>We hebben een verzoek ontvangen om uw wachtwoord te resetten. Klik op de onderstaande knop om een nieuw wachtwoord aan te maken:</p><p><a href=\"{{resetLink}}\" style=\"display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;\">Wachtwoord Resetten</a></p><p>Deze link verloopt over {{expiryTime}}.</p><p>Als u geen wachtwoord reset heeft aangevraagd, negeer dan deze e-mail.</p><p>Met vriendelijke groet,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "sr",
        "subject": "Захтев за Ресетовање Лозинке",
        "htmlContent": "<h2>Захтев за Ресетовање Лозинке</h2><p>Здраво {{customerName}},</p><p>Примили смо захтев за ресетовање ваше лозинке. Кликните на дугме испод да бисте креирали нову лозинку:</p><p><a href=\"{{resetLink}}\" style=\"display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;\">Ресетуј Лозинку</a></p><p>Ова веза истиче за {{expiryTime}}.</p><p>Ако нисте затражили ресетовање лозинке, молимо игноришите ову е-пошту.</p><p>С поштовањем,<br>HP Chiptuningfiles Тим</p>"
      },
      {
        "language": "tr",
        "subject": "Şifre Sıfırlama Talebi",
        "htmlContent": "<h2>Şifre Sıfırlama Talebi</h2><p>Merhaba {{customerName}},</p><p>Şifrenizi sıfırlamak için bir talep aldık. Yeni bir şifre oluşturmak için aşağıdaki düğmeye tıklayın:</p><p><a href=\"{{resetLink}}\" style=\"display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;\">Şifreyi Sıfırla</a></p><p>Bu bağlantı {{expiryTime}} içinde sona erecektir.</p><p>Şifre sıfırlama talebinde bulunmadıysanız, lütfen bu e-postayı görmezden gelin.</p><p>Saygılarımızla,<br>HP Chiptuningfiles Ekibi</p>"
      }
    ]
  },
  {
    "name": "Invoice Email",
    "description": "Invoice email sent with PDF attachment",
    "variables": [
      "customerName",
      "invoiceNumber",
      "amount",
      "invoiceDate",
      "dueDate"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "invoice_email",
    "translations": [
      {
        "language": "de",
        "subject": "Rechnung {{invoiceNumber}} - HP Chiptuningfiles",
        "htmlContent": "<h2>Rechnung {{invoiceNumber}}</h2><p>Sehr geehrte(r) {{customerName}},</p><p>Anbei finden Sie Ihre Rechnung.</p><p><strong>Rechnungsdetails:</strong></p><ul><li>Rechnungsnummer: {{invoiceNumber}}</li><li>Betrag: €{{amount}}</li><li>Rechnungsdatum: {{invoiceDate}}</li><li>Fälligkeitsdatum: {{dueDate}}</li></ul><p>Vielen Dank für Ihr Vertrauen.</p><p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "en",
        "subject": "Invoice {{invoiceNumber}} - HP Chiptuningfiles",
        "htmlContent": "<h2>Invoice {{invoiceNumber}}</h2><p>Dear {{customerName}},</p><p>Please find your invoice attached to this email.</p><p><strong>Invoice Details:</strong></p><ul><li>Invoice Number: {{invoiceNumber}}</li><li>Amount: €{{amount}}</li><li>Invoice Date: {{invoiceDate}}</li><li>Due Date: {{dueDate}}</li></ul><p>Thank you for your business.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "fr",
        "subject": "Facture {{invoiceNumber}} - HP Chiptuningfiles",
        "htmlContent": "<h2>Facture {{invoiceNumber}}</h2><p>Cher(e) {{customerName}},</p><p>Veuillez trouver votre facture en pièce jointe.</p><p><strong>Détails de la facture:</strong></p><ul><li>Numéro de facture: {{invoiceNumber}}</li><li>Montant: €{{amount}}</li><li>Date de facturation: {{invoiceDate}}</li><li>Date d'échéance: {{dueDate}}</li></ul><p>Merci pour votre confiance.</p><p>Cordialement,<br>L'équipe HP Chiptuningfiles</p>"
      },
      {
        "language": "hr",
        "subject": "Račun {{invoiceNumber}} - HP Chiptuningfiles",
        "htmlContent": "<h2>Račun {{invoiceNumber}}</h2><p>Poštovani {{customerName}},</p><p>Vaš račun možete pronaći u prilogu ove e-pošte.</p><p><strong>Detalji računa:</strong></p><ul><li>Broj računa: {{invoiceNumber}}</li><li>Iznos: €{{amount}}</li><li>Datum računa: {{invoiceDate}}</li><li>Datum dospijeća: {{dueDate}}</li></ul><p>Hvala vam na povjerenju.</p><p>S poštovanjem,<br>HP Chiptuningfiles Tim</p>"
      },
      {
        "language": "nl",
        "subject": "Factuur {{invoiceNumber}} - HP Chiptuningfiles",
        "htmlContent": "<h2>Factuur {{invoiceNumber}}</h2><p>Beste {{customerName}},</p><p>Bijgevoegd vindt u uw factuur.</p><p><strong>Factuurgegevens:</strong></p><ul><li>Factuurnummer: {{invoiceNumber}}</li><li>Bedrag: €{{amount}}</li><li>Factuurdatum: {{invoiceDate}}</li><li>Vervaldatum: {{dueDate}}</li></ul><p>Bedankt voor uw vertrouwen.</p><p>Met vriendelijke groet,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "sr",
        "subject": "Рачун {{invoiceNumber}} - HP Chiptuningfiles",
        "htmlContent": "<h2>Рачун {{invoiceNumber}}</h2><p>Поштовани {{customerName}},</p><p>Ваш рачун можете пронаћи у прилогу ове е-поште.</p><p><strong>Детаљи рачуна:</strong></p><ul><li>Број рачуна: {{invoiceNumber}}</li><li>Износ: €{{amount}}</li><li>Датум рачуна: {{invoiceDate}}</li><li>Датум доспећа: {{dueDate}}</li></ul><p>Хвала вам на поверењу.</p><p>С поштовањем,<br>HP Chiptuningfiles Тим</p>"
      },
      {
        "language": "tr",
        "subject": "Fatura {{invoiceNumber}} - HP Chiptuningfiles",
        "htmlContent": "<h2>Fatura {{invoiceNumber}}</h2><p>Sayın {{customerName}},</p><p>Faturanızı bu e-postanın ekinde bulabilirsiniz.</p><p><strong>Fatura Detayları:</strong></p><ul><li>Fatura Numarası: {{invoiceNumber}}</li><li>Tutar: €{{amount}}</li><li>Fatura Tarihi: {{invoiceDate}}</li><li>Vade Tarihi: {{dueDate}}</li></ul><p>İş birliğiniz için teşekkür ederiz.</p><p>Saygılarımızla,<br>HP Chiptuningfiles Ekibi</p>"
      }
    ]
  },
  {
    "name": "Subscription Payment Failed",
    "description": "Sent when subscription payment fails",
    "variables": [
      "customerName",
      "subscriptionName",
      "retryDate"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "subscription_payment_failed_customer",
    "translations": [
      {
        "language": "de",
        "subject": "Zahlung Fehlgeschlagen für {{subscriptionName}}",
        "htmlContent": "<h2>Zahlung Fehlgeschlagen</h2><p>Sehr geehrte(r) {{customerName}},</p><p>Wir konnten die Zahlung für Ihr <strong>{{subscriptionName}}</strong> Abonnement nicht verarbeiten.</p><p>Wir werden die Zahlung am {{retryDate}} erneut versuchen. Bitte stellen Sie sicher, dass Ihre Zahlungsmethode aktuell ist.</p><p>Wenn Sie Hilfe benötigen, wenden Sie sich bitte an unser Support-Team.</p><p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "en",
        "subject": "Payment Failed for {{subscriptionName}}",
        "htmlContent": "<h2>Payment Failed</h2><p>Dear {{customerName}},</p><p>We were unable to process the payment for your <strong>{{subscriptionName}}</strong> subscription.</p><p>We will retry the payment on {{retryDate}}. Please ensure your payment method is up to date.</p><p>If you need assistance, please contact our support team.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "fr",
        "subject": "Paiement Échoué pour {{subscriptionName}}",
        "htmlContent": "<h2>Paiement Échoué</h2><p>Cher(e) {{customerName}},</p><p>Nous n'avons pas pu traiter le paiement de votre abonnement <strong>{{subscriptionName}}</strong>.</p><p>Nous réessayerons le paiement le {{retryDate}}. Veuillez vous assurer que votre méthode de paiement est à jour.</p><p>Si vous avez besoin d'aide, veuillez contacter notre équipe support.</p><p>Cordialement,<br>L'équipe HP Chiptuningfiles</p>"
      },
      {
        "language": "hr",
        "subject": "Plaćanje Neuspješno za {{subscriptionName}}",
        "htmlContent": "<h2>Plaćanje Neuspješno</h2><p>Poštovani {{customerName}},</p><p>Nismo mogli obraditi plaćanje za vašu <strong>{{subscriptionName}}</strong> pretplatu.</p><p>Pokušat ćemo ponovno naplatiti {{retryDate}}. Molimo provjerite je li vaša metoda plaćanja ažurna.</p><p>Ako trebate pomoć, molimo kontaktirajte naš tim za podršku.</p><p>S poštovanjem,<br>HP Chiptuningfiles Tim</p>"
      },
      {
        "language": "nl",
        "subject": "Betaling Mislukt voor {{subscriptionName}}",
        "htmlContent": "<h2>Betaling Mislukt</h2><p>Beste {{customerName}},</p><p>We konden de betaling voor uw <strong>{{subscriptionName}}</strong> abonnement niet verwerken.</p><p>We proberen de betaling opnieuw op {{retryDate}}. Zorg ervoor dat uw betaalmethode up-to-date is.</p><p>Als u hulp nodig heeft, neem dan contact op met ons supportteam.</p><p>Met vriendelijke groet,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "sr",
        "subject": "Плаћање Неуспешно за {{subscriptionName}}",
        "htmlContent": "<h2>Плаћање Неуспешно</h2><p>Поштовани {{customerName}},</p><p>Нисмо могли да обрадимо плаћање за вашу <strong>{{subscriptionName}}</strong> претплату.</p><p>Покушаћемо поново да наплатимо {{retryDate}}. Молимо проверите да ли је ваш начин плаћања ажуран.</p><p>Ако вам је потребна помоћ, молимо контактирајте наш тим за подршку.</p><p>С поштовањем,<br>HP Chiptuningfiles Тим</p>"
      },
      {
        "language": "tr",
        "subject": "{{subscriptionName}} için Ödeme Başarısız",
        "htmlContent": "<h2>Ödeme Başarısız</h2><p>Sayın {{customerName}},</p><p><strong>{{subscriptionName}}</strong> aboneliğiniz için ödemeyi işleyemedik.</p><p>Ödemeyi {{retryDate}} tarihinde tekrar deneyeceğiz. Lütfen ödeme yönteminizin güncel olduğundan emin olun.</p><p>Yardıma ihtiyacınız varsa, lütfen destek ekibimizle iletişime geçin.</p><p>Saygılarımızla,<br>HP Chiptuningfiles Ekibi</p>"
      }
    ]
  },
  {
    "name": "Subscription Renewed - Customer",
    "description": "Sent when subscription is successfully renewed",
    "variables": [
      "customerName",
      "subscriptionName",
      "creditsAdded",
      "nextBillingDate"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "subscription_renewed_customer",
    "translations": [
      {
        "language": "de",
        "subject": "Abonnement Verlängert - {{subscriptionName}}",
        "htmlContent": "<h2>Abonnement Verlängert!</h2><p>Sehr geehrte(r) {{customerName}},</p><p>Ihr <strong>{{subscriptionName}}</strong> Abonnement wurde erfolgreich verlängert.</p><p><strong>{{creditsAdded}}</strong> Credits wurden Ihrem Konto hinzugefügt.</p><p>Ihr nächstes Rechnungsdatum ist <strong>{{nextBillingDate}}</strong>.</p><p>Vielen Dank für Ihr fortwährendes Vertrauen in HP Chiptuningfiles!</p><p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "en",
        "subject": "Subscription Renewed - {{subscriptionName}}",
        "htmlContent": "<h2>Subscription Renewed!</h2><p>Dear {{customerName}},</p><p>Your <strong>{{subscriptionName}}</strong> subscription has been successfully renewed.</p><p><strong>{{creditsAdded}}</strong> credits have been added to your account.</p><p>Your next billing date is <strong>{{nextBillingDate}}</strong>.</p><p>Thank you for your continued trust in HP Chiptuningfiles!</p><p>Best regards,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "fr",
        "subject": "Abonnement Renouvelé - {{subscriptionName}}",
        "htmlContent": "<h2>Abonnement Renouvelé!</h2><p>Cher(e) {{customerName}},</p><p>Votre abonnement <strong>{{subscriptionName}}</strong> a été renouvelé avec succès.</p><p><strong>{{creditsAdded}}</strong> crédits ont été ajoutés à votre compte.</p><p>Votre prochaine date de facturation est le <strong>{{nextBillingDate}}</strong>.</p><p>Merci pour votre confiance continue en HP Chiptuningfiles!</p><p>Cordialement,<br>L'équipe HP Chiptuningfiles</p>"
      },
      {
        "language": "hr",
        "subject": "Pretplata Obnovljena - {{subscriptionName}}",
        "htmlContent": "<h2>Pretplata Obnovljena!</h2><p>Poštovani {{customerName}},</p><p>Vaša <strong>{{subscriptionName}}</strong> pretplata je uspješno obnovljena.</p><p><strong>{{creditsAdded}}</strong> kredita je dodano na vaš račun.</p><p>Vaš sljedeći datum naplate je <strong>{{nextBillingDate}}</strong>.</p><p>Hvala vam na kontinuiranom povjerenju u HP Chiptuningfiles!</p><p>S poštovanjem,<br>HP Chiptuningfiles Tim</p>"
      },
      {
        "language": "nl",
        "subject": "Abonnement Verlengd - {{subscriptionName}}",
        "htmlContent": "<h2>Abonnement Verlengd!</h2><p>Beste {{customerName}},</p><p>Uw <strong>{{subscriptionName}}</strong> abonnement is succesvol verlengd.</p><p><strong>{{creditsAdded}}</strong> credits zijn toegevoegd aan uw account.</p><p>Uw volgende factuurdatum is <strong>{{nextBillingDate}}</strong>.</p><p>Bedankt voor uw voortdurende vertrouwen in HP Chiptuningfiles!</p><p>Met vriendelijke groet,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "sr",
        "subject": "Претплата Обновљена - {{subscriptionName}}",
        "htmlContent": "<h2>Претплата Обновљена!</h2><p>Поштовани {{customerName}},</p><p>Ваша <strong>{{subscriptionName}}</strong> претплата је успешно обновљена.</p><p><strong>{{creditsAdded}}</strong> кредита је додато на ваш рачун.</p><p>Ваш следећи датум наплате је <strong>{{nextBillingDate}}</strong>.</p><p>Хвала вам на континуираном поверењу у HP Chiptuningfiles!</p><p>С поштовањем,<br>HP Chiptuningfiles Тим</p>"
      },
      {
        "language": "tr",
        "subject": "Abonelik Yenilendi - {{subscriptionName}}",
        "htmlContent": "<h2>Abonelik Yenilendi!</h2><p>Sayın {{customerName}},</p><p><strong>{{subscriptionName}}</strong> aboneliğiniz başarıyla yenilendi.</p><p>Hesabınıza <strong>{{creditsAdded}}</strong> kredi eklendi.</p><p>Bir sonraki fatura tarihiniz <strong>{{nextBillingDate}}</strong>.</p><p>HP Chiptuningfiles'e olan güveniniz için teşekkür ederiz!</p><p>Saygılarımızla,<br>HP Chiptuningfiles Ekibi</p>"
      }
    ]
  },
  {
    "name": "Subscription Renewed - Admin",
    "description": "Admin notification when subscription renews",
    "variables": [
      "customerName",
      "customerEmail",
      "subscriptionName",
      "creditsAdded"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "subscription_renewed_admin",
    "translations": [
      {
        "language": "en",
        "subject": "Subscription Renewed: {{customerName}} - {{subscriptionName}}",
        "htmlContent": "<h2>Subscription Renewed</h2><p>A subscription has been renewed.</p><p><strong>Customer:</strong> {{customerName}} ({{customerEmail}})</p><p><strong>Subscription:</strong> {{subscriptionName}}</p><p><strong>Credits Added:</strong> {{creditsAdded}}</p>"
      }
    ]
  },
  {
    "name": "VAT Number Updated",
    "description": "Sent when customer updates their VAT number",
    "variables": [
      "customerName",
      "vatNumber",
      "email"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "vat_number_submitted",
    "translations": [
      {
        "language": "en",
        "subject": "VAT Number Updated - {{vatNumber}}",
        "htmlContent": "<h2>VAT Number Updated</h2><p>Dear {{customerName}},</p><p>Your VAT number has been successfully updated to: <strong>{{vatNumber}}</strong></p><p>If you did not make this change, please contact our support team immediately.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>"
      }
    ]
  },
  {
    "name": "Ticket Status Changed",
    "description": "Email sent to customer when their support ticket status is changed by admin",
    "variables": [
      "customerName",
      "ticketId",
      "ticketSubject",
      "newStatus"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "ticket_status_changed",
    "translations": [
      {
        "language": "de",
        "subject": "Ihr Support-Ticket #{{ticketId}} Status Aktualisiert",
        "htmlContent": "<h2>Hallo {{customerName}},</h2><p>Der Status Ihres Support-Tickets wurde aktualisiert.</p><p><strong>Ticket-ID:</strong> #{{ticketId}}<br><strong>Betreff:</strong> {{ticketSubject}}<br><strong>Neuer Status:</strong> {{newStatus}}</p><p>Klicken Sie auf die Schaltfläche unten, um Ihr Ticket und Aktualisierungen anzuzeigen.</p>"
      },
      {
        "language": "en",
        "subject": "Your Support Ticket #{{ticketId}} Status Updated",
        "htmlContent": "<h2>Hello {{customerName}},</h2><p>The status of your support ticket has been updated.</p><p><strong>Ticket ID:</strong> #{{ticketId}}<br><strong>Subject:</strong> {{ticketSubject}}<br><strong>New Status:</strong> {{newStatus}}</p><p>Click the button below to view your ticket and any updates.</p>"
      },
      {
        "language": "fr",
        "subject": "Votre Ticket Support #{{ticketId}} Statut Mis à Jour",
        "htmlContent": "<h2>Bonjour {{customerName}},</h2><p>Le statut de votre ticket de support a été mis à jour.</p><p><strong>ID du Ticket:</strong> #{{ticketId}}<br><strong>Sujet:</strong> {{ticketSubject}}<br><strong>Nouveau Statut:</strong> {{newStatus}}</p><p>Cliquez sur le bouton ci-dessous pour voir votre ticket et les mises à jour.</p>"
      },
      {
        "language": "nl",
        "subject": "Uw Support Ticket #{{ticketId}} Status Bijgewerkt",
        "htmlContent": "<h2>Hallo {{customerName}},</h2><p>De status van uw support ticket is bijgewerkt.</p><p><strong>Ticket ID:</strong> #{{ticketId}}<br><strong>Onderwerp:</strong> {{ticketSubject}}<br><strong>Nieuwe Status:</strong> {{newStatus}}</p><p>Klik op de knop hieronder om uw ticket en eventuele updates te bekijken.</p>"
      }
    ]
  },
  {
    "name": "Credits Added by Admin",
    "description": "Email sent to customer when admin adds credits to their account",
    "variables": [
      "customerName",
      "creditAmount",
      "newBalance",
      "reason"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "credits_added",
    "translations": [
      {
        "language": "de",
        "subject": "{{creditAmount}} Credits zu Ihrem Konto Hinzugefügt",
        "htmlContent": "<h2>Hallo {{customerName}},</h2><p>Gute Nachrichten! <strong>{{creditAmount}} Credits</strong> wurden Ihrem Konto gutgeschrieben.</p><p><strong>Grund:</strong> {{reason}}</p><p><strong>Ihr neuer Kontostand:</strong> {{newBalance}} Credits</p><p>Klicken Sie unten, um Ihr Konto anzuzeigen.</p>"
      },
      {
        "language": "en",
        "subject": "{{creditAmount}} Credits Added to Your Account",
        "htmlContent": "<h2>Hello {{customerName}},</h2><p>Great news! <strong>{{creditAmount}} credits</strong> have been added to your account.</p><p><strong>Reason:</strong> {{reason}}</p><p><strong>Your new balance:</strong> {{newBalance}} credits</p><p>Click below to view your account.</p>"
      },
      {
        "language": "fr",
        "subject": "{{creditAmount}} Crédits Ajoutés à Votre Compte",
        "htmlContent": "<h2>Bonjour {{customerName}},</h2><p>Bonne nouvelle! <strong>{{creditAmount}} crédits</strong> ont été ajoutés à votre compte.</p><p><strong>Raison:</strong> {{reason}}</p><p><strong>Votre nouveau solde:</strong> {{newBalance}} crédits</p><p>Cliquez ci-dessous pour voir votre compte.</p>"
      },
      {
        "language": "nl",
        "subject": "{{creditAmount}} Credits Toegevoegd aan Uw Account",
        "htmlContent": "<h2>Hallo {{customerName}},</h2><p>Goed nieuws! <strong>{{creditAmount}} credits</strong> zijn toegevoegd aan uw account.</p><p><strong>Reden:</strong> {{reason}}</p><p><strong>Uw nieuwe saldo:</strong> {{newBalance}} credits</p><p>Klik hieronder om uw account te bekijken.</p>"
      }
    ]
  },
  {
    "name": "Credits Deducted by Admin",
    "description": "Email sent to customer when admin removes credits from their account",
    "variables": [
      "customerName",
      "creditAmount",
      "newBalance",
      "reason"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "credits_deducted",
    "translations": [
      {
        "language": "de",
        "subject": "{{creditAmount}} Credits von Ihrem Konto Abgezogen",
        "htmlContent": "<h2>Hallo {{customerName}},</h2><p><strong>{{creditAmount}} Credits</strong> wurden von Ihrem Konto abgezogen.</p><p><strong>Grund:</strong> {{reason}}</p><p><strong>Ihr neuer Kontostand:</strong> {{newBalance}} Credits</p><p>Bei Fragen wenden Sie sich bitte an den Support.</p>"
      },
      {
        "language": "en",
        "subject": "{{creditAmount}} Credits Deducted from Your Account",
        "htmlContent": "<h2>Hello {{customerName}},</h2><p><strong>{{creditAmount}} credits</strong> have been deducted from your account.</p><p><strong>Reason:</strong> {{reason}}</p><p><strong>Your new balance:</strong> {{newBalance}} credits</p><p>If you have any questions, please contact support.</p>"
      },
      {
        "language": "fr",
        "subject": "{{creditAmount}} Crédits Déduits de Votre Compte",
        "htmlContent": "<h2>Bonjour {{customerName}},</h2><p><strong>{{creditAmount}} crédits</strong> ont été déduits de votre compte.</p><p><strong>Raison:</strong> {{reason}}</p><p><strong>Votre nouveau solde:</strong> {{newBalance}} crédits</p><p>Si vous avez des questions, veuillez contacter le support.</p>"
      },
      {
        "language": "nl",
        "subject": "{{creditAmount}} Credits Afgetrokken van Uw Account",
        "htmlContent": "<h2>Hallo {{customerName}},</h2><p><strong>{{creditAmount}} credits</strong> zijn afgetrokken van uw account.</p><p><strong>Reden:</strong> {{reason}}</p><p><strong>Uw nieuwe saldo:</strong> {{newBalance}} credits</p><p>Als u vragen heeft, neem dan contact op met support.</p>"
      }
    ]
  },
  {
    "name": "Subscription Upgraded - Customer",
    "description": "Email sent to customer when subscription is upgraded",
    "variables": [],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "subscription_upgraded_customer",
    "translations": [
      {
        "language": "en",
        "subject": "Your Subscription Has Been Upgraded",
        "htmlContent": "<p>Dear {{customerName}},</p><p>Your subscription has been successfully upgraded from {{oldPlanName}} to {{newPlanName}}.</p><p>{{creditsAdded}} additional credits have been added to your account. Your new monthly price is €{{newMonthlyPrice}}.</p><p>Thank you for upgrading!</p>"
      },
      {
        "language": "nl",
        "subject": "Uw Abonnement Is Geüpgraded",
        "htmlContent": "<p>Beste {{customerName}},</p><p>Uw abonnement is succesvol geüpgraded van {{oldPlanName}} naar {{newPlanName}}.</p><p>{{creditsAdded}} extra credits zijn toegevoegd aan uw account. Uw nieuwe maandelijkse prijs is €{{newMonthlyPrice}}.</p><p>Bedankt voor het upgraden!</p>"
      }
    ]
  },
  {
    "name": "Subscription Upgraded - Admin",
    "description": "Email sent to admin when customer upgrades subscription",
    "variables": [],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "subscription_upgraded_admin",
    "translations": [
      {
        "language": "en",
        "subject": "Customer Upgraded Subscription",
        "htmlContent": "<p>Customer {{customerName}} ({{customerEmail}}) has upgraded their subscription.</p><p>From: {{oldPlanName}}<br>To: {{newPlanName}}</p><p>Credits added: {{creditsAdded}}<br>New monthly price: €{{newMonthlyPrice}}</p>"
      },
      {
        "language": "nl",
        "subject": "Klant Heeft Abonnement Geüpgraded",
        "htmlContent": "<p>Klant {{customerName}} ({{customerEmail}}) heeft hun abonnement geüpgraded.</p><p>Van: {{oldPlanName}}<br>Naar: {{newPlanName}}</p><p>Credits toegevoegd: {{creditsAdded}}<br>Nieuwe maandelijkse prijs: €{{newMonthlyPrice}}</p>"
      }
    ]
  },
  {
    "name": "Subscription Downgraded - Customer",
    "description": "Email sent to customer when subscription downgrade is scheduled",
    "variables": [],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "subscription_downgraded_customer",
    "translations": [
      {
        "language": "en",
        "subject": "Your Subscription Downgrade Has Been Scheduled",
        "htmlContent": "<p>Dear {{customerName}},</p><p>Your subscription downgrade from {{currentPlanName}} to {{newPlanName}} has been scheduled.</p><p>This change will take effect on {{effectiveDate}}. Your new monthly price will be €{{newMonthlyPrice}}.</p>"
      },
      {
        "language": "nl",
        "subject": "Uw Abonnement Downgrade Is Gepland",
        "htmlContent": "<p>Beste {{customerName}},</p><p>Uw abonnement downgrade van {{currentPlanName}} naar {{newPlanName}} is gepland.</p><p>Deze wijziging gaat in op {{effectiveDate}}. Uw nieuwe maandelijkse prijs wordt €{{newMonthlyPrice}}.</p>"
      }
    ]
  },
  {
    "name": "Subscription Downgraded - Admin",
    "description": "Email sent to admin when customer schedules subscription downgrade",
    "variables": [],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "subscription_downgraded_admin",
    "translations": [
      {
        "language": "en",
        "subject": "Customer Scheduled Subscription Downgrade",
        "htmlContent": "<p>Customer {{customerName}} ({{customerEmail}}) has scheduled a subscription downgrade.</p><p>From: {{currentPlanName}}<br>To: {{newPlanName}}</p><p>Effective date: {{effectiveDate}}<br>New monthly price: €{{newMonthlyPrice}}</p>"
      },
      {
        "language": "nl",
        "subject": "Klant Heeft Abonnement Downgrade Gepland",
        "htmlContent": "<p>Klant {{customerName}} ({{customerEmail}}) heeft een abonnement downgrade gepland.</p><p>Van: {{currentPlanName}}<br>Naar: {{newPlanName}}</p><p>Ingangsdatum: {{effectiveDate}}<br>Nieuwe maandelijkse prijs: €{{newMonthlyPrice}}</p>"
      }
    ]
  },
  {
    "name": "Password Reset Confirmation",
    "description": "Confirmation email sent after password has been successfully reset",
    "variables": [
      "customerName",
      "resetDate"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "password_reset_confirmation",
    "translations": [
      {
        "language": "en",
        "subject": "Your Password Has Been Reset",
        "htmlContent": "<h2>Password Reset Confirmation</h2><p>Hello {{customerName}},</p><p>Your password was successfully reset on {{resetDate}}.</p><p>If you did not make this change, please contact our support team immediately.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>"
      }
    ]
  },
  {
    "name": "iFrame Purchase - Admin",
    "description": "Notification to admin when customer purchases iFrame subscription",
    "variables": [
      "customerName",
      "customerEmail",
      "amount",
      "invoiceNumber"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "iframe_purchase_admin",
    "translations": [
      {
        "language": "en",
        "subject": "New iFrame Subscription: {{customerName}}",
        "htmlContent": "<h2>New iFrame Subscription Purchased</h2><p>A customer has purchased an iFrame subscription.</p><p><strong>Customer:</strong> {{customerName}} ({{customerEmail}})</p><p><strong>Details:</strong></p><ul><li>Amount: €{{amount}}</li><li>Invoice Number: {{invoiceNumber}}</li><li>Product: iFrame Car Database - 1 Year License</li></ul><p>Please contact the customer within 24 hours to set up their iFrame access.</p>"
      },
      {
        "language": "nl",
        "subject": "Nieuwe iFrame Abonnement: {{customerName}}",
        "htmlContent": "<h2>Nieuw iFrame Abonnement Gekocht</h2><p>Een klant heeft een iFrame abonnement gekocht.</p><p><strong>Klant:</strong> {{customerName}} ({{customerEmail}})</p><p><strong>Details:</strong></p><ul><li>Bedrag: €{{amount}}</li><li>Factuurnummer: {{invoiceNumber}}</li><li>Product: iFrame Auto Database - 1 Jaar Licentie</li></ul><p>Neem binnen 24 uur contact op met de klant om hun iFrame toegang in te stellen.</p>"
      }
    ]
  },
  {
    "name": "iFrame Purchase - Customer",
    "description": "Confirmation sent to customer after iFrame subscription purchase",
    "variables": [
      "customerName",
      "amount",
      "invoiceNumber"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "iframe_purchase_customer",
    "translations": [
      {
        "language": "en",
        "subject": "Your iFrame Subscription Confirmation - Invoice {{invoiceNumber}}",
        "htmlContent": "<h2>Thank you for your iFrame subscription!</h2><p>Dear {{customerName}},</p><p>Your iFrame Car Database subscription has been successfully purchased.</p><p><strong>Purchase Details:</strong></p><ul><li>Product: iFrame Car Database - 1 Year License</li><li>Amount: €{{amount}}</li><li>Invoice Number: {{invoiceNumber}}</li></ul><p>Our engineers will contact you within 24 hours to set up your iFrame integration.</p><p>Your invoice is attached to this email.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "nl",
        "subject": "Uw iFrame Abonnement Bevestiging - Factuur {{invoiceNumber}}",
        "htmlContent": "<h2>Bedankt voor uw iFrame abonnement!</h2><p>Beste {{customerName}},</p><p>Uw iFrame Auto Database abonnement is succesvol gekocht.</p><p><strong>Aankoop Details:</strong></p><ul><li>Product: iFrame Auto Database - 1 Jaar Licentie</li><li>Bedrag: €{{amount}}</li><li>Factuurnummer: {{invoiceNumber}}</li></ul><p>Onze engineers zullen binnen 24 uur contact met u opnemen om uw iFrame integratie in te stellen.</p><p>Uw factuur is bijgevoegd bij deze email.</p><p>Met vriendelijke groeten,<br>HP Chiptuningfiles Team</p>"
      }
    ]
  },
  {
    "name": "Admin Account Created",
    "description": "Notification sent to new admin users when their account is created",
    "variables": [
      "adminName",
      "adminEmail",
      "loginLink"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "admin_account_created",
    "translations": [
      {
        "language": "bs",
        "subject": "Dobrodošli u Admin Panel",
        "htmlContent": "<p>Pozdrav {{adminName}},</p><p>Vaš administratorski račun je uspješno kreiran.</p><p><strong>E-mail:</strong> {{adminEmail}}</p><p>Sada se možete prijaviti na admin panel koristeći dugme ispod.</p>"
      },
      {
        "language": "de",
        "subject": "Willkommen im Admin-Panel",
        "htmlContent": "<p>Hallo {{adminName}},</p><p>Ihr Administratorkonto wurde erfolgreich erstellt.</p><p><strong>E-Mail:</strong> {{adminEmail}}</p><p>Sie können sich jetzt über den untenstehenden Button im Admin-Panel anmelden.</p>"
      },
      {
        "language": "en",
        "subject": "Welcome to the Admin Panel",
        "htmlContent": "<p>Hello {{adminName}},</p><p>Your administrator account has been created successfully.</p><p><strong>Email:</strong> {{adminEmail}}</p><p>You can now login to the admin panel using the button below.</p>"
      },
      {
        "language": "fr",
        "subject": "Bienvenue sur le Panneau Admin",
        "htmlContent": "<p>Bonjour {{adminName}},</p><p>Votre compte administrateur a été créé avec succès.</p><p><strong>E-mail:</strong> {{adminEmail}}</p><p>Vous pouvez maintenant vous connecter au panneau d'administration en utilisant le bouton ci-dessous.</p>"
      },
      {
        "language": "nl",
        "subject": "Welkom bij het Admin Panel",
        "htmlContent": "<p>Hallo {{adminName}},</p><p>Uw beheerdersaccount is succesvol aangemaakt.</p><p><strong>E-mail:</strong> {{adminEmail}}</p><p>U kunt nu inloggen op het adminpaneel via de onderstaande knop.</p>"
      },
      {
        "language": "sr",
        "subject": "Добродошли у Админ Панел",
        "htmlContent": "<p>Здраво {{adminName}},</p><p>Ваш администраторски налог је успешно креиран.</p><p><strong>Е-пошта:</strong> {{adminEmail}}</p><p>Сада се можете пријавити на админ панел користећи дугме испод.</p>"
      },
      {
        "language": "tr",
        "subject": "Yönetici Paneline Hoş Geldiniz",
        "htmlContent": "<p>Merhaba {{adminName}},</p><p>Yönetici hesabınız başarıyla oluşturuldu.</p><p><strong>E-posta:</strong> {{adminEmail}}</p><p>Aşağıdaki butonu kullanarak yönetici paneline giriş yapabilirsiniz.</p>"
      }
    ]
  },
  {
    "name": "Admin Account Deleted",
    "description": "Notification sent when an admin account is deleted",
    "variables": [
      "adminName",
      "adminEmail"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "admin_account_deleted",
    "translations": [
      {
        "language": "bs",
        "subject": "Administratorski račun obrisan",
        "htmlContent": "<p>Pozdrav {{adminName}},</p><p>Vaš administratorski račun je uklonjen iz sistema.</p><p>Ako smatrate da je ovo učinjeno greškom, kontaktirajte administratora sistema.</p>"
      },
      {
        "language": "de",
        "subject": "Admin-Konto gelöscht",
        "htmlContent": "<p>Hallo {{adminName}},</p><p>Ihr Administratorkonto wurde aus dem System entfernt.</p><p>Wenn Sie der Meinung sind, dass dies ein Fehler war, wenden Sie sich bitte an den Systemadministrator.</p>"
      },
      {
        "language": "en",
        "subject": "Admin Account Deleted",
        "htmlContent": "<p>Hello {{adminName}},</p><p>Your administrator account has been removed from the system.</p><p>If you believe this was done in error, please contact the system administrator.</p>"
      },
      {
        "language": "fr",
        "subject": "Compte administrateur supprimé",
        "htmlContent": "<p>Bonjour {{adminName}},</p><p>Votre compte administrateur a été supprimé du système.</p><p>Si vous pensez qu'il s'agit d'une erreur, veuillez contacter l'administrateur système.</p>"
      },
      {
        "language": "nl",
        "subject": "Beheerdersaccount verwijderd",
        "htmlContent": "<p>Hallo {{adminName}},</p><p>Uw beheerdersaccount is uit het systeem verwijderd.</p><p>Als u denkt dat dit per ongeluk is gebeurd, neem dan contact op met de systeembeheerder.</p>"
      },
      {
        "language": "sr",
        "subject": "Администраторски налог обрисан",
        "htmlContent": "<p>Здраво {{adminName}},</p><p>Ваш администраторски налог је уклоњен из система.</p><p>Ако сматрате да је ово учињено грешком, контактирајте администратора система.</p>"
      },
      {
        "language": "tr",
        "subject": "Yönetici Hesabı Silindi",
        "htmlContent": "<p>Merhaba {{adminName}},</p><p>Yönetici hesabınız sistemden kaldırıldı.</p><p>Bunun yanlışlıkla yapıldığını düşünüyorsanız, lütfen sistem yöneticisiyle iletişime geçin.</p>"
      }
    ]
  },
  {
    "name": "EVC Credit Purchase - Customer",
    "description": "Email sent to customer after successful EVC credit purchase",
    "variables": [
      "customerName",
      "credits",
      "evcCustomerNumber",
      "amount",
      "invoiceNumber",
      "paymentMethod"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "evc_credit_purchase_customer",
    "translations": [
      {
        "language": "de",
        "subject": "Ihre EVC Credits wurden hinzugefügt - Rechnung {{invoiceNumber}}",
        "htmlContent": "<h2>EVC Credits Kaufbestätigung</h2><p>Sehr geehrte/r {{customerName}},</p><p>Vielen Dank für Ihren Einkauf! Ihre EVC Credits wurden erfolgreich Ihrem Konto hinzugefügt.</p><h3>Kaufdetails:</h3><ul><li><strong>Credits hinzugefügt:</strong> {{credits}} EVC Credits</li><li><strong>EVC-Konto:</strong> {{evcCustomerNumber}}</li><li><strong>Bezahlter Betrag:</strong> €{{amount}}</li><li><strong>Rechnungsnummer:</strong> {{invoiceNumber}}</li><li><strong>Zahlungsmethode:</strong> {{paymentMethod}}</li></ul><p>Ihre Rechnung ist dieser E-Mail beigefügt.</p><p>Sie können Ihre EVC Credits sofort über Ihr EVC Chiptuning-Tool nutzen.</p><p>Bei Fragen stehen wir Ihnen gerne zur Verfügung.</p><p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "en",
        "subject": "Your EVC Credits Have Been Added - Invoice {{invoiceNumber}}",
        "htmlContent": "<h2>EVC Credits Purchase Confirmation</h2><p>Dear {{customerName}},</p><p>Thank you for your purchase! Your EVC credits have been successfully added to your account.</p><h3>Purchase Details:</h3><ul><li><strong>Credits Added:</strong> {{credits}} EVC Credits</li><li><strong>EVC Account:</strong> {{evcCustomerNumber}}</li><li><strong>Amount Paid:</strong> €{{amount}}</li><li><strong>Invoice Number:</strong> {{invoiceNumber}}</li><li><strong>Payment Method:</strong> {{paymentMethod}}</li></ul><p>Your invoice is attached to this email.</p><p>You can start using your EVC credits immediately through your EVC chiptuning tool.</p><p>If you have any questions, please don't hesitate to contact us.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "fr",
        "subject": "Vos crédits EVC ont été ajoutés - Facture {{invoiceNumber}}",
        "htmlContent": "<h2>Confirmation d'achat de crédits EVC</h2><p>Cher/Chère {{customerName}},</p><p>Merci pour votre achat ! Vos crédits EVC ont été ajoutés avec succès à votre compte.</p><h3>Détails de l'achat :</h3><ul><li><strong>Crédits ajoutés :</strong> {{credits}} Crédits EVC</li><li><strong>Compte EVC :</strong> {{evcCustomerNumber}}</li><li><strong>Montant payé :</strong> €{{amount}}</li><li><strong>Numéro de facture :</strong> {{invoiceNumber}}</li><li><strong>Méthode de paiement :</strong> {{paymentMethod}}</li></ul><p>Votre facture est jointe à cet e-mail.</p><p>Vous pouvez utiliser vos crédits EVC immédiatement via votre outil EVC chiptuning.</p><p>Si vous avez des questions, n'hésitez pas à nous contacter.</p><p>Cordialement,<br>L'équipe HP Chiptuningfiles</p>"
      },
      {
        "language": "hr",
        "subject": "Vaši EVC Krediti su Dodani - Račun {{invoiceNumber}}",
        "htmlContent": "<h2>Potvrda Kupnje EVC Kredita</h2><p>Poštovani {{customerName}},</p><p>Hvala vam na kupnji! Vaši EVC krediti uspješno su dodani na vaš račun.</p><h3>Detalji Kupnje:</h3><ul><li><strong>Dodani krediti:</strong> {{credits}} EVC Kredita</li><li><strong>EVC Račun:</strong> {{evcCustomerNumber}}</li><li><strong>Plaćeni iznos:</strong> €{{amount}}</li><li><strong>Broj računa:</strong> {{invoiceNumber}}</li><li><strong>Način plaćanja:</strong> {{paymentMethod}}</li></ul><p>Vaš račun je priložen ovom e-mailu.</p><p>Možete odmah početi koristiti svoje EVC kredite putem vašeg EVC chiptuning alata.</p><p>Ako imate pitanja, slobodno nas kontaktirajte.</p><p>Srdačan pozdrav,<br>HP Chiptuningfiles Tim</p>"
      },
      {
        "language": "nl",
        "subject": "Je EVC Credits zijn toegevoegd - Factuur {{invoiceNumber}}",
        "htmlContent": "<h2>EVC Credits Aankoopbevestiging</h2><p>Beste {{customerName}},</p><p>Bedankt voor je aankoop! Je EVC credits zijn succesvol aan je account toegevoegd.</p><h3>Aankoopgegevens:</h3><ul><li><strong>Credits toegevoegd:</strong> {{credits}} EVC Credits</li><li><strong>EVC-account:</strong> {{evcCustomerNumber}}</li><li><strong>Betaald bedrag:</strong> €{{amount}}</li><li><strong>Factuurnummer:</strong> {{invoiceNumber}}</li><li><strong>Betaalmethode:</strong> {{paymentMethod}}</li></ul><p>Je factuur is bijgevoegd bij deze e-mail.</p><p>Je kunt je EVC credits direct gebruiken via je EVC chiptuning tool.</p><p>Heb je vragen? Neem gerust contact met ons op.</p><p>Met vriendelijke groet,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "sr",
        "subject": "Ваши EVC Кредити су Додати - Рачун {{invoiceNumber}}",
        "htmlContent": "<h2>Потврда Куповине EVC Кредита</h2><p>Поштовани {{customerName}},</p><p>Хвала вам на куповини! Ваши EVC кредити успешно су додати на ваш рачун.</p><h3>Детаљи Куповине:</h3><ul><li><strong>Додати кредити:</strong> {{credits}} EVC Кредита</li><li><strong>EVC Рачун:</strong> {{evcCustomerNumber}}</li><li><strong>Плаћени износ:</strong> €{{amount}}</li><li><strong>Број рачуна:</strong> {{invoiceNumber}}</li><li><strong>Начин плаћања:</strong> {{paymentMethod}}</li></ul><p>Ваш рачун је приложен овом е-маилу.</p><p>Можете одмах почети да користите своје EVC кредите путем вашег EVC chiptuning алата.</p><p>Ако имате питања, слободно нас контактирајте.</p><p>Срдачан поздрав,<br>HP Chiptuningfiles Тим</p>"
      },
      {
        "language": "tr",
        "subject": "EVC Kredileriniz Eklendi - Fatura {{invoiceNumber}}",
        "htmlContent": "<h2>EVC Kredi Satın Alma Onayı</h2><p>Sayın {{customerName}},</p><p>Satın alımınız için teşekkür ederiz! EVC kredileriniz hesabınıza başarıyla eklendi.</p><h3>Satın Alma Detayları:</h3><ul><li><strong>Eklenen Krediler:</strong> {{credits}} EVC Kredisi</li><li><strong>EVC Hesabı:</strong> {{evcCustomerNumber}}</li><li><strong>Ödenen Tutar:</strong> €{{amount}}</li><li><strong>Fatura Numarası:</strong> {{invoiceNumber}}</li><li><strong>Ödeme Yöntemi:</strong> {{paymentMethod}}</li></ul><p>Faturanız bu e-postaya eklenmiştir.</p><p>EVC kredilerinizi EVC chiptuning aracınız üzerinden hemen kullanmaya başlayabilirsiniz.</p><p>Sorularınız varsa bizimle iletişime geçmekten çekinmeyin.</p><p>Saygılarımızla,<br>HP Chiptuningfiles Ekibi</p>"
      }
    ]
  },
  {
    "name": "EVC Credit Purchase - Admin",
    "description": "Email sent to admin when customer purchases EVC credits",
    "variables": [
      "customerName",
      "customerEmail",
      "credits",
      "evcCustomerNumber",
      "amount",
      "invoiceNumber",
      "paymentMethod"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "evc_credit_purchase_admin",
    "translations": [
      {
        "language": "de",
        "subject": "Neuer EVC Credit Kauf - {{customerName}}",
        "htmlContent": "<h2>Neuer EVC Credit Kauf</h2><p>Ein Kunde hat EVC Credits gekauft.</p><h3>Kundendetails:</h3><ul><li><strong>Kunde:</strong> {{customerName}}</li><li><strong>E-Mail:</strong> {{customerEmail}}</li></ul><h3>Kaufdetails:</h3><ul><li><strong>Gekaufte Credits:</strong> {{credits}} EVC Credits</li><li><strong>EVC-Konto:</strong> {{evcCustomerNumber}}</li><li><strong>Betrag:</strong> €{{amount}}</li><li><strong>Rechnungsnummer:</strong> {{invoiceNumber}}</li><li><strong>Zahlungsmethode:</strong> {{paymentMethod}}</li></ul><p>Die Credits wurden automatisch dem EVC-Konto des Kunden gutgeschrieben.</p>"
      },
      {
        "language": "en",
        "subject": "New EVC Credit Purchase - {{customerName}}",
        "htmlContent": "<h2>New EVC Credit Purchase</h2><p>A customer has purchased EVC credits.</p><h3>Customer Details:</h3><ul><li><strong>Customer:</strong> {{customerName}}</li><li><strong>Email:</strong> {{customerEmail}}</li></ul><h3>Purchase Details:</h3><ul><li><strong>Credits Purchased:</strong> {{credits}} EVC Credits</li><li><strong>EVC Account:</strong> {{evcCustomerNumber}}</li><li><strong>Amount:</strong> €{{amount}}</li><li><strong>Invoice Number:</strong> {{invoiceNumber}}</li><li><strong>Payment Method:</strong> {{paymentMethod}}</li></ul><p>The credits have been automatically delivered to the customer's EVC account.</p>"
      },
      {
        "language": "fr",
        "subject": "Nouvel Achat de Crédits EVC - {{customerName}}",
        "htmlContent": "<h2>Nouvel Achat de Crédits EVC</h2><p>Un client a acheté des crédits EVC.</p><h3>Détails du Client :</h3><ul><li><strong>Client :</strong> {{customerName}}</li><li><strong>E-mail :</strong> {{customerEmail}}</li></ul><h3>Détails de l'Achat :</h3><ul><li><strong>Crédits achetés :</strong> {{credits}} Crédits EVC</li><li><strong>Compte EVC :</strong> {{evcCustomerNumber}}</li><li><strong>Montant :</strong> €{{amount}}</li><li><strong>Numéro de facture :</strong> {{invoiceNumber}}</li><li><strong>Méthode de paiement :</strong> {{paymentMethod}}</li></ul><p>Les crédits ont été automatiquement livrés sur le compte EVC du client.</p>"
      },
      {
        "language": "hr",
        "subject": "Nova Kupnja EVC Kredita - {{customerName}}",
        "htmlContent": "<h2>Nova Kupnja EVC Kredita</h2><p>Kupac je kupio EVC kredite.</p><h3>Podaci o Kupcu:</h3><ul><li><strong>Kupac:</strong> {{customerName}}</li><li><strong>E-mail:</strong> {{customerEmail}}</li></ul><h3>Detalji Kupnje:</h3><ul><li><strong>Kupljeni krediti:</strong> {{credits}} EVC Kredita</li><li><strong>EVC Račun:</strong> {{evcCustomerNumber}}</li><li><strong>Iznos:</strong> €{{amount}}</li><li><strong>Broj računa:</strong> {{invoiceNumber}}</li><li><strong>Način plaćanja:</strong> {{paymentMethod}}</li></ul><p>Krediti su automatski isporučeni na EVC račun kupca.</p>"
      },
      {
        "language": "nl",
        "subject": "Nieuwe EVC Credit Aankoop - {{customerName}}",
        "htmlContent": "<h2>Nieuwe EVC Credit Aankoop</h2><p>Een klant heeft EVC credits gekocht.</p><h3>Klantgegevens:</h3><ul><li><strong>Klant:</strong> {{customerName}}</li><li><strong>E-mail:</strong> {{customerEmail}}</li></ul><h3>Aankoopgegevens:</h3><ul><li><strong>Gekochte credits:</strong> {{credits}} EVC Credits</li><li><strong>EVC-account:</strong> {{evcCustomerNumber}}</li><li><strong>Bedrag:</strong> €{{amount}}</li><li><strong>Factuurnummer:</strong> {{invoiceNumber}}</li><li><strong>Betaalmethode:</strong> {{paymentMethod}}</li></ul><p>De credits zijn automatisch geleverd aan het EVC-account van de klant.</p>"
      },
      {
        "language": "sr",
        "subject": "Нова Куповина EVC Кредита - {{customerName}}",
        "htmlContent": "<h2>Нова Куповина EVC Кредита</h2><p>Купац је купио EVC кредите.</p><h3>Подаци о Купцу:</h3><ul><li><strong>Купац:</strong> {{customerName}}</li><li><strong>Е-маил:</strong> {{customerEmail}}</li></ul><h3>Детаљи Куповине:</h3><ul><li><strong>Купљени кредити:</strong> {{credits}} EVC Кредита</li><li><strong>EVC Рачун:</strong> {{evcCustomerNumber}}</li><li><strong>Износ:</strong> €{{amount}}</li><li><strong>Број рачуна:</strong> {{invoiceNumber}}</li><li><strong>Начин плаћања:</strong> {{paymentMethod}}</li></ul><p>Кредити су аутоматски испоручени на EVC рачун купца.</p>"
      },
      {
        "language": "tr",
        "subject": "Yeni EVC Kredi Satın Alımı - {{customerName}}",
        "htmlContent": "<h2>Yeni EVC Kredi Satın Alımı</h2><p>Bir müşteri EVC kredisi satın aldı.</p><h3>Müşteri Bilgileri:</h3><ul><li><strong>Müşteri:</strong> {{customerName}}</li><li><strong>E-posta:</strong> {{customerEmail}}</li></ul><h3>Satın Alma Detayları:</h3><ul><li><strong>Satın Alınan Krediler:</strong> {{credits}} EVC Kredisi</li><li><strong>EVC Hesabı:</strong> {{evcCustomerNumber}}</li><li><strong>Tutar:</strong> €{{amount}}</li><li><strong>Fatura Numarası:</strong> {{invoiceNumber}}</li><li><strong>Ödeme Yöntemi:</strong> {{paymentMethod}}</li></ul><p>Krediler otomatik olarak müşterinin EVC hesabına teslim edildi.</p>"
      }
    ]
  },
  {
    "name": "File Order Submitted - Customer",
    "description": "Sent to customers when their file order is automatically submitted after payment",
    "variables": [
      "customerName",
      "vehicleMake",
      "vehicleModel",
      "tuningStage",
      "orderId"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "new_file_order_customer",
    "translations": [
      {
        "language": "de",
        "subject": "Ihre Bestellung wurde eingereicht - Bestellung #{{orderId}}",
        "htmlContent": "<p>Sehr geehrte(r) {{customerName}},</p>\n<p>Gute Nachrichten! Ihre Zahlung wurde erfolgreich verarbeitet und Ihre Tuning-Dateibestellung wurde automatisch eingereicht.</p>\n<p><strong>Bestelldetails:</strong></p>\n<ul>\n<li>Bestellnummer: #{{orderId}}</li>\n<li>Fahrzeug: {{vehicleMake}} {{vehicleModel}}</li>\n<li>Service: {{tuningStage}}</li>\n</ul>\n<p>Unser Team arbeitet jetzt an Ihrer Datei und wird Sie benachrichtigen, sobald sie fertig ist.</p>\n<p>Sie können den Status Ihrer Bestellung in Ihrem Dashboard verfolgen.</p>\n<p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "en",
        "subject": "Your File Order Has Been Submitted - Order #{{orderId}}",
        "htmlContent": "<p>Dear {{customerName}},</p>\n<p>Great news! Your payment has been successfully processed and your tuning file order has been automatically submitted.</p>\n<p><strong>Order Details:</strong></p>\n<ul>\n<li>Order ID: #{{orderId}}</li>\n<li>Vehicle: {{vehicleMake}} {{vehicleModel}}</li>\n<li>Service: {{tuningStage}}</li>\n</ul>\n<p>Our team is now working on your file and will notify you as soon as it is ready.</p>\n<p>You can track the status of your order in your dashboard.</p>\n<p>Best regards,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "fr",
        "subject": "Votre commande de fichier a été soumise - Commande #{{orderId}}",
        "htmlContent": "<p>Cher {{customerName}},</p>\n<p>Bonne nouvelle ! Votre paiement a été traité avec succès et votre commande de fichier de tuning a été automatiquement soumise.</p>\n<p><strong>Détails de la commande :</strong></p>\n<ul>\n<li>Numéro de commande : #{{orderId}}</li>\n<li>Véhicule : {{vehicleMake}} {{vehicleModel}}</li>\n<li>Service : {{tuningStage}}</li>\n</ul>\n<p>Notre équipe travaille maintenant sur votre fichier et vous informera dès qu il sera prêt.</p>\n<p>Vous pouvez suivre le statut de votre commande dans votre tableau de bord.</p>\n<p>Cordialement,<br>HP Chiptuningfiles Team</p>"
      },
      {
        "language": "nl",
        "subject": "Uw bestandsbestelling is ingediend - Bestelling #{{orderId}}",
        "htmlContent": "<p>Beste {{customerName}},</p>\n<p>Goed nieuws! Uw betaling is succesvol verwerkt en uw tuning bestandsbestelling is automatisch ingediend.</p>\n<p><strong>Bestelgegevens:</strong></p>\n<ul>\n<li>Bestelnummer: #{{orderId}}</li>\n<li>Voertuig: {{vehicleMake}} {{vehicleModel}}</li>\n<li>Service: {{tuningStage}}</li>\n</ul>\n<p>Ons team werkt nu aan uw bestand en zal u op de hoogte stellen zodra het klaar is.</p>\n<p>U kunt de status van uw bestelling volgen in uw dashboard.</p>\n<p>Met vriendelijke groet,<br>HP Chiptuningfiles Team</p>"
      }
    ]
  },
  {
    "name": "New File Order - Admin",
    "description": "Sent to admins when a new file order is submitted",
    "variables": [
      "customerName",
      "customerEmail",
      "vehicleMake",
      "vehicleModel",
      "tuningStage",
      "orderId"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "new_file_order_admin",
    "translations": [
      {
        "language": "en",
        "subject": "New File Order Received - Order #{{orderId}}",
        "htmlContent": "<p>A new file order has been submitted.</p>\n<p><strong>Customer Details:</strong></p>\n<ul>\n<li>Customer: {{customerName}}</li>\n<li>Email: {{customerEmail}}</li>\n</ul>\n<p><strong>Order Details:</strong></p>\n<ul>\n<li>Order ID: #{{orderId}}</li>\n<li>Vehicle: {{vehicleMake}} {{vehicleModel}}</li>\n<li>Service: {{tuningStage}}</li>\n</ul>\n<p>Please review and process this order.</p>"
      },
      {
        "language": "nl",
        "subject": "Nieuwe bestandsbestelling ontvangen - Bestelling #{{orderId}}",
        "htmlContent": "<p>Er is een nieuwe bestandsbestelling ingediend.</p>\n<p><strong>Klantgegevens:</strong></p>\n<ul>\n<li>Klant: {{customerName}}</li>\n<li>E-mail: {{customerEmail}}</li>\n</ul>\n<p><strong>Bestelgegevens:</strong></p>\n<ul>\n<li>Bestelnummer: #{{orderId}}</li>\n<li>Voertuig: {{vehicleMake}} {{vehicleModel}}</li>\n<li>Service: {{tuningStage}}</li>\n</ul>\n<p>Bekijk en verwerk deze bestelling.</p>"
      }
    ]
  },
  {
    "name": "New Customer Credit Purchase - Admin",
    "description": "Notification to admins when a new customer registers and purchases credits via the order wizard",
    "variables": [
      "customerName",
      "customerEmail",
      "creditsAdded",
      "amountPaid",
      "tuningGroupName",
      "isNewUser"
    ],
    "isActive": true,
    "defaultLanguage": "en",
    "emailType": "new_customer_credit_purchase_admin",
    "translations": [
      {
        "language": "en",
        "subject": "New Customer Registered & Purchased Credits",
        "htmlContent": "<h2>New Customer Registration with Credit Purchase</h2><p>A new customer has registered and purchased credits:</p><p><strong>Customer:</strong> {{customerName}}<br><strong>Email:</strong> {{customerEmail}}<br><strong>Credits Purchased:</strong> {{creditsAdded}}<br><strong>Amount Paid:</strong> €{{amountPaid}}<br><strong>Package:</strong> {{tuningGroupName}}</p><p>The customer account has been created and credits have been added to their balance.</p>"
      },
      {
        "language": "nl",
        "subject": "Nieuwe Klant Geregistreerd & Credits Gekocht",
        "htmlContent": "<h2>Nieuwe Klant Registratie met Credit Aankoop</h2><p>Een nieuwe klant heeft zich geregistreerd en credits gekocht:</p><p><strong>Klant:</strong> {{customerName}}<br><strong>E-mail:</strong> {{customerEmail}}<br><strong>Credits Gekocht:</strong> {{creditsAdded}}<br><strong>Betaald Bedrag:</strong> €{{amountPaid}}<br><strong>Pakket:</strong> {{tuningGroupName}}</p><p>Het klantaccount is aangemaakt en credits zijn aan hun saldo toegevoegd.</p>"
      }
    ]
  }
];

  let created = 0, updated = 0, failed = 0;
  const errors = [];

  for (let i = 0; i < templates.length; i++) {
    const template = templates[i];
    console.log('[' + (i + 1) + '/' + templates.length + '] Processing: ' + template.emailType);
    
    try {
      const existing = existingByType[template.emailType];
      
      if (existing) {
        const res = await fetch('/api/admin/email-templates/' + existing.id, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            name: template.name,
            description: template.description,
            variables: template.variables,
            isActive: template.isActive,
            defaultLanguage: template.defaultLanguage,
            translations: template.translations
          })
        });
        if (!res.ok) throw new Error('Update failed: ' + res.status);
        updated++;
        console.log('  Updated: ' + template.emailType);
      } else {
        const res = await fetch('/api/admin/email-templates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            emailType: template.emailType,
            name: template.name,
            description: template.description,
            variables: template.variables,
            isActive: template.isActive,
            defaultLanguage: template.defaultLanguage,
            translations: template.translations
          })
        });
        if (!res.ok) throw new Error('Create failed: ' + res.status);
        created++;
        console.log('  Created: ' + template.emailType);
      }
    } catch (err) {
      failed++;
      errors.push(template.emailType + ': ' + err.message);
      console.error('  FAILED: ' + template.emailType + ' - ' + err.message);
    }
  }

  console.log('');
  console.log('=== IMPORT COMPLETE ===');
  console.log('Created: ' + created);
  console.log('Updated: ' + updated);
  console.log('Failed: ' + failed);
  if (errors.length > 0) console.log('Errors:', errors);
  
  const verifyResponse = await fetch('/api/admin/email-templates');
  const finalTemplates = await verifyResponse.json();
  console.log('Total templates in database: ' + finalTemplates.length);
})();
