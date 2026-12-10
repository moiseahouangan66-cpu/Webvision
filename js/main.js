// Animation du curseur spécifique pour l'Index
document.addEventListener('DOMContentLoaded', () => {
    const cursorIndex = document.createElement('div');
    cursorIndex.className = 'custom-cursor-index';
    document.body.appendChild(cursorIndex);

    window.addEventListener('mousemove', (e) => {
        cursorIndex.style.left = `${e.clientX}px`;
        cursorIndex.style.top = `${e.clientY}px`;
    });

    document.querySelectorAll('a, button, input, select, textarea').forEach(el => {
        el.addEventListener('mouseenter', () => cursorIndex.classList.add('hovered'));
        el.addEventListener('mouseleave', () => cursorIndex.classList.remove('hovered'));
    });
});

// Lance l’entrée immersive uniquement après l’action explicite du visiteur.
document.addEventListener('DOMContentLoaded', () => { // Attend que l’écran d’entrée et son bouton existent.
    const intro = document.getElementById('wv-intro'); // Récupère le rideau doré d’accueil.
    const enterButton = document.getElementById('wv-intro-enter'); // Récupère la commande d’entrée visible.
    if (!intro || !enterButton) return; // Laisse l’index utilisable si l’écran d’entrée n’est pas présent.
    if (intro.classList.contains('is-dismissed')) return; // N’affiche pas de nouveau le rideau après l’entrée déjà jouée dans cette session.
    enterButton.addEventListener('click', () => { // Déclenche l’animation au clic ou au toucher du bouton.
        if (intro.classList.contains('is-entering')) return; // Empêche les activations répétées pendant l’animation.
        try { sessionStorage.setItem('webvisionIntroSeen', '1'); } catch (error) { /* Le rideau se termine quand même si le stockage est indisponible. */ } // Mémorise l’entrée pour éviter de la répéter pendant cette session.
        intro.classList.add('is-entering'); // Écarte les deux symboles puis lance la chute du rideau.
        window.setTimeout(() => { // Attend la fin du mouvement avant de libérer la page.
            intro.classList.add('is-dismissed'); // Retire le rideau de l’affichage et des interactions.
            document.documentElement.classList.remove('wv-intro-pending'); // Restaure le défilement normal de la page.
            document.documentElement.classList.add('wv-intro-seen'); // Mémorise l’état fermé pour les retours sur l’index.
            document.querySelectorAll('#accueil .wv-hero-title-line').forEach((line) => line.classList.add('wv-intro-revealed')); // Révèle les deux accroches après le passage du rideau.
            intro.setAttribute('aria-hidden', 'true'); // Retire la boîte de dialogue du parcours des lecteurs d’écran.
            intro.removeAttribute('aria-modal'); // Termine le mode modal après la fermeture visuelle.
        }, 1480); // Synchronise le retrait avec la chute du rideau.
    }); // Termine l’action de révélation de l’accueil.
}); // Termine l’initialisation de l’écran d’entrée.

// Pilote l’iris de l’index vers Média et son ouverture au retour.
document.addEventListener('DOMContentLoaded', () => { // Attend que le masque partagé soit chargé avant de préparer les liens.
    const transition = document.querySelector('.wv-page-transition'); // Récupère l’unique iris des transitions entre pages.
    if (!transition) return; // Préserve la navigation si le masque n’existe pas dans la page.
    if (document.documentElement.classList.contains('wv-page-arriving')) { // Vérifie si Média vient d’ouvrir l’index.
        transition.classList.add('is-revealing'); // Déploie l’iris pour révéler l’accueil.
        window.setTimeout(() => { // Attend la fin de l’ouverture avant de retirer l’état temporaire.
            document.documentElement.classList.remove('wv-page-arriving'); // Termine le mode arrivée après la révélation.
            transition.classList.remove('is-revealing'); // Nettoie l’animation de l’iris ouvert.
        }, 270); // Synchronise le nettoyage avec l’ouverture de 250 ms et une courte marge.
    } // Termine l’ouverture de l’iris sur l’index.
    document.addEventListener('click', (event) => { // Observe les liens directs vers le portfolio Média.
        const link = event.target.closest('a[href="portfolio-media.html"]'); // Repère le lien Explorer sans cibler les nouveaux onglets.
        if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target) return; // Laisse les clics spéciaux au navigateur.
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; // Garde la navigation immédiate si les mouvements sont réduits.
        event.preventDefault(); // Attend que l’iris couvre la page avant de naviguer.
        transition.style.setProperty('--wv-transition-accent', '#FFD600'); // Teinte la couverture avec l’accent jaune de la page Média.
        transition.style.setProperty('--wv-transition-glow', 'rgb(255 214 0 / 0.34)'); // Ajoute un halo jaune discret de l’univers Média.
        transition.style.setProperty('--wv-transition-halo', 'rgb(138 43 226 / 0.24)'); // Ajoute un reflet violet discret propre à Média.
        try { sessionStorage.setItem('wvTransitionTarget', 'media'); } catch (error) { /* La couverture reste visible même sans stockage. */ } // Prépare l’ouverture de l’iris à l’arrivée sur Média.
        transition.classList.add('is-covering'); // Referme l’iris avant le changement de page.
        window.setTimeout(() => { window.location.href = link.href; }, 170); // Navigue juste après la couverture de 150 ms.
    }); // Termine l’interception des liens vers Média.
}); // Termine la transition de l’index vers Média.

// Anime doucement le viseur au scroll puis garde son suivi souris sur ordinateur.
document.addEventListener('DOMContentLoaded', () => { // Attend que le viseur du hero soit disponible.
    const heroViewfinder = document.querySelector('.wv-viewfinder'); // Récupère le cadre qui contient les deux images.
    const heroScreenSheen = heroViewfinder?.querySelector('.wv-screen-sheen'); // Récupère le reflet qui reste limité à l’écran de code.
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)'); // Vérifie qu’un pointeur précis, comme une souris, est disponible.
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)'); // Vérifie si le visiteur préfère réduire les animations.
    const heroGsapReady = Boolean(window.gsap && window.ScrollTrigger); // Vérifie que les animations locales du scroll sont prêtes.
    if (heroViewfinder && heroScreenSheen && heroGsapReady && !reduceMotion.matches) { // Anime le hero seulement si ses éléments et la préférence le permettent.
        window.gsap.registerPlugin(window.ScrollTrigger); // Active le lien entre GSAP et le défilement natif.
        window.gsap.fromTo(heroViewfinder, { y: 12, rotationX: 1.4, scale: 0.985, transformPerspective: 1100 }, { y: -8, rotationX: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: heroViewfinder, start: 'top 84%', end: 'bottom 28%', scrub: 0.75 } }); // Donne un léger mouvement de caméra au cadre sans accrocher la page.
        window.gsap.fromTo(heroScreenSheen, { xPercent: -150, autoAlpha: 0 }, { xPercent: 150, autoAlpha: 0.48, ease: 'none', scrollTrigger: { trigger: heroViewfinder, start: 'top 82%', end: 'bottom 28%', scrub: 0.65 } }); // Fait glisser un reflet doux sur l’écran réel de la photo.
    } // Termine les deux effets liés au passage du viseur dans l’écran.
    if (!heroViewfinder || !finePointer.matches || reduceMotion.matches) return; // Ne lance pas l’effet sur mobile, sans cadre ou en mouvement réduit.
    heroViewfinder.addEventListener('pointermove', (event) => { // Suit le pointeur lorsqu’il se déplace dans le viseur.
        if (event.pointerType !== 'mouse') return; // Ignore le stylet et les interactions tactiles.
        const bounds = heroViewfinder.getBoundingClientRect(); // Mesure la position et la taille du cadre.
        const pointerX = (event.clientX - bounds.left) / bounds.width - 0.5; // Convertit la position horizontale en valeur centrée.
        const pointerY = (event.clientY - bounds.top) / bounds.height - 0.5; // Convertit la position verticale en valeur centrée.
        heroViewfinder.style.setProperty('--wv-pointer-x', `${pointerX * 5}px`); // Déplace légèrement le fond Web sous le pointeur.
        heroViewfinder.style.setProperty('--wv-pointer-y', `${pointerY * 5}px`); // Ajoute un déplacement vertical discret au fond.
    }); // Termine le suivi du pointeur.
    heroViewfinder.addEventListener('pointerleave', () => { // Réinitialise le déplacement quand la souris quitte le cadre.
        heroViewfinder.style.setProperty('--wv-pointer-x', '0px'); // Replace le fond Web à son point de départ.
        heroViewfinder.style.setProperty('--wv-pointer-y', '0px'); // Replace le fond vertical à son point de départ.
    }); // Termine la remise au repos du viseur.
}); // Termine l’effet de profondeur du hero.

// Rend les prestations explorables par catégorie et relie leur décor au défilement.
document.addEventListener('DOMContentLoaded', () => { // Attend que les filtres et les cartes soient chargés.
    const servicesSection = document.getElementById('services'); // Récupère la section dont le décor suivra la catégorie sélectionnée.
    const serviceFilterButtons = document.querySelectorAll('#services [data-service-filter]'); // Récupère les quatre boutons de catégorie.
    const serviceCards = Array.from(document.querySelectorAll('#services [data-service-category]')); // Récupère les huit prestations existantes dans un tableau réutilisable.
    const serviceSceneImages = document.querySelectorAll('#services .wv-service-scene img'); // Récupère les photos de fond de la scène.
    const serviceFeedback = document.getElementById('wv-service-feedback'); // Récupère le retour visuel annoncé après chaque filtre.
    const reduceServiceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; // Respecte la préférence système de mouvement réduit.
    const serviceGsapReady = Boolean(window.gsap && window.ScrollTrigger); // Vérifie que GSAP et son module de défilement sont chargés.
    if (!servicesSection || serviceFilterButtons.length === 0 || serviceCards.length === 0) return; // Préserve les autres pages si ces éléments sont absents.
    const updateServiceFeedback = () => { // Calcule le nombre de prestations actuellement affichées.
        const visibleCount = serviceCards.filter((card) => !card.hidden).length; // Compte les cartes qui correspondent au filtre actif.
        if (serviceFeedback) serviceFeedback.textContent = `${visibleCount} prestation${visibleCount > 1 ? 's' : ''} affichée${visibleCount > 1 ? 's' : ''}`; // Confirme le résultat du choix sans inventer de contenu.
    }; // Termine le calcul du retour de filtre.
    updateServiceFeedback(); // Affiche le nombre initial de prestations.
    if (serviceGsapReady) { // Active les effets de profondeur seulement si la bibliothèque locale est disponible.
        window.gsap.registerPlugin(window.ScrollTrigger); // Connecte ScrollTrigger à GSAP.
        if (!reduceServiceMotion && serviceSceneImages.length > 0) { // Laisse les images fixes si une réduction de mouvement est demandée.
            const webSceneImage = servicesSection.querySelector('.wv-service-scene-web'); // Isole le visuel de développement web.
            const mediaSceneImage = servicesSection.querySelector('.wv-service-scene-media'); // Isole le visuel de production vidéo.
            if (webSceneImage) window.gsap.fromTo(webSceneImage, { yPercent: 12, scale: 1.16 }, { yPercent: -10, scale: 1.04, ease: 'none', scrollTrigger: { trigger: servicesSection, start: 'top top', end: 'bottom bottom', scrub: 1.1 } }); // Fait voyager le visuel Web en sens inverse du contenu qui défile.
            if (mediaSceneImage) window.gsap.fromTo(mediaSceneImage, { yPercent: -10, scale: 1.16 }, { yPercent: 12, scale: 1.04, ease: 'none', scrollTrigger: { trigger: servicesSection, start: 'top top', end: 'bottom bottom', scrub: 1.1 } }); // Fait dériver la seconde photo dans l’autre sens pour donner de la profondeur.
        } // Termine l’installation de la profondeur de scène.
        
    } // Termine l’initialisation optionnelle de GSAP.

    if (serviceGsapReady) { // Prépare le retournement des cartes dès que la bibliothèque locale est disponible.
        serviceCards.forEach((card) => { // Active chaque prestation comme une petite scène à deux faces.
            const cardFront = card.querySelector(':scope > div'); // Récupère la face existante qui contient les détails de l’offre.
            const serviceAction = cardFront?.querySelector(':scope > a[href="#contact"]'); // Récupère l’action déjà présente sur la carte.
            const serviceDetails = cardFront?.querySelector(':scope > div:not(.absolute)'); // Repère le contenu sans le badge décoratif de la formule complète.
            const servicePrice = cardFront?.querySelector('.text-2xl.font-black'); // Récupère le tarif déjà validé dans le HTML sans inventer de montant.
            const serviceTitle = card.querySelector('h3')?.textContent.trim(); // Réutilise le vrai titre comme repère sur la seconde face.
            if (!cardFront || !serviceAction || !serviceDetails || !servicePrice || !serviceTitle) return; // Laisse intacte toute carte dont la structure diffère.
            const priceTextNode = Array.from(servicePrice.childNodes).find((node) => node.nodeType === Node.TEXT_NODE && /\d/.test(node.nodeValue)); // Repère uniquement le texte du montant pour préserver les unités comme FCFA.
            const priceToken = priceTextNode?.nodeValue.trim().match(/\d[\d.]*/)?.[0]; // Isole un montant numérique sans confondre les libellés sur devis.
            const numericPrice = priceToken ? Number(priceToken.replace(/\./g, '')) : null; // Convertit le montant en nombre pour son animation de compteur.
            const priceSpacing = priceTextNode?.nodeValue.match(/\s*$/)?.[0] || ''; // Mémorise l’espace avant l’unité affichée dans un élément séparé.
            const originalPriceText = priceTextNode?.nodeValue || ''; // Conserve le montant exact pour l’affichage sans mouvement réduit.
            if (numericPrice !== null && priceTextNode && !reduceServiceMotion) priceTextNode.nodeValue = `0${priceSpacing}`; // Prépare le compteur à partir de zéro sans modifier le prix final mémorisé.
            cardFront.classList.add('wv-service-card-front'); // Applique les styles de recto nécessaires au retournement 3D.
            const estimateNote = document.createElement('p'); // Crée une précision pour distinguer un tarif de départ d’un devis.
            estimateNote.className = 'wv-service-estimate-note'; // Applique le style de la précision du tarif.
            estimateNote.textContent = numericPrice !== null ? 'Montant indicatif : il peut varier selon votre projet.' : 'Le budget dépend du périmètre du projet.'; // Distingue les prix affichés des prestations dont le montant est à établir.
            const flipButton = document.createElement('button'); // Crée une action tactile pour découvrir le verso.
            flipButton.className = 'wv-service-card-flip'; // Applique le style de commande de retournement.
            flipButton.type = 'button'; // Évite que ce contrôle ne soumette un formulaire.
            flipButton.setAttribute('aria-expanded', 'false'); // Annonce que les détails de la seconde face sont fermés.
            flipButton.textContent = 'Voir l’estimation'; // Invite à découvrir le repère de prix au verso.
            serviceDetails.appendChild(flipButton); // Place la commande après les informations existantes.
            const cardBack = document.createElement('div'); // Crée le verso sans dupliquer le contenu commercial.
            cardBack.className = 'wv-service-card-back'; // Applique la structure visuelle du verso.
            cardBack.setAttribute('aria-hidden', 'true'); // Cache le verso fermé aux lecteurs d’écran.
            cardBack.inert = true; // Empêche le focus clavier d’entrer dans le verso fermé.
            const backTitle = document.createElement('h3'); // Crée un titre de repère pour le verso.
            backTitle.className = 'wv-service-card-back-title'; // Applique le style du titre de verso.
            const backTitleText = document.createElement('span'); // Garde le nom de la prestation dans un seul élément accessible.
            backTitleText.textContent = serviceTitle; // Conserve le titre d’origine sans le répéter ni le transformer.
            const backTitleRule = document.createElement('span'); // Ajoute un petit repère visuel sous le nom.
            backTitleRule.setAttribute('aria-hidden', 'true'); // Évite d’annoncer le filet décoratif aux lecteurs d’écran.
            backTitleRule.style.cssText = 'width:2.5rem;height:2px;border-radius:999px;background:var(--site-accent);box-shadow:0 0 12px rgb(var(--site-accent-rgb) / 0.22)'; // Trace un filet doré fin, assorti à l’identité du site.
            backTitle.append(backTitleText, backTitleRule); // Assemble le nom unique et son filet décoratif.
            backTitle.style.cssText = `display:flex;flex-direction:column;align-items:center;gap:0.65rem;max-width:100%;margin:0;color:var(--site-text);font-size:${serviceTitle.length > 19 ? 'clamp(1.1rem, 2.5vw, 1.35rem)' : 'clamp(1.25rem, 3vw, 1.55rem)'};font-weight:800;letter-spacing:-0.035em;line-height:1.2;text-align:center`; // Donne au titre une hiérarchie nette et ajuste sa taille à sa longueur.
            serviceAction.textContent = card.dataset.estimateAction || 'Demander un devis'; // Garde le libellé personnalisé des nouvelles cartes et le libellé actuel des autres.
            serviceAction.classList.add('wv-service-card-action'); // Prépare le lien existant sur le verso.
            serviceAction.addEventListener('click', () => { // Prépare le besoin correspondant avant le défilement natif vers le formulaire.
                const matchingServiceRadio = document.querySelector(`#whatsapp-contact-form input[name="project_type"][data-service="${card.dataset.serviceCategory}"]`); // Cherche le choix Web, Média ou Pack correspondant à cette carte.
                if (!matchingServiceRadio) return; // Garde le lien de contact fonctionnel si le formulaire ou le choix n’existe pas.
                matchingServiceRadio.checked = true; // Présélectionne le service de la carte dans le formulaire.
                matchingServiceRadio.dispatchEvent(new Event('change', { bubbles: true })); // Met à jour le destinataire WhatsApp avec le routage déjà en place.
            }); // Termine la préparation du formulaire avant la navigation vers le contact.
            const returnButton = document.createElement('button'); // Crée le contrôle pour revenir aux détails.
            returnButton.className = 'wv-service-card-return'; // Applique le style de retour au recto.
            returnButton.type = 'button'; // Évite toute soumission de formulaire.
            returnButton.textContent = 'Retour à l’offre'; // Donne une consigne claire pour inverser le geste.
            cardBack.append(backTitle, estimateNote, servicePrice, serviceAction, returnButton); // Affiche une seule fois le nom de l’offre au verso avant son estimation.
            const cardRotator = document.createElement('div'); // Crée l’axe qui porte la rotation 3D.
            cardRotator.className = 'wv-service-card-rotator'; // Applique la perspective de la carte.
            card.insertBefore(cardRotator, cardFront); // Place l’axe à l’intérieur de la carte extérieure.
            cardRotator.append(cardFront, cardBack); // Dispose les deux faces sur le même axe de rotation.
            card.classList.add('is-flippable'); // Active les styles 3D seulement une fois les faces prêtes.
            const setCardFlipped = (isFlipped) => { // Centralise le mouvement et l’état accessible des faces.
                flipButton.setAttribute('aria-expanded', String(isFlipped)); // Annonce l’état ouvert ou fermé du verso.
                cardFront.setAttribute('aria-hidden', String(isFlipped)); // Cache le recto quand il passe derrière.
                cardFront.inert = isFlipped; // Retire les commandes du recto du parcours clavier au verso.
                cardBack.setAttribute('aria-hidden', String(!isFlipped)); // Rend le verso accessible uniquement quand il est visible.
                cardBack.inert = !isFlipped; // Active le lien et le bouton du verso seulement quand il est visible.
                if (reduceServiceMotion) { if (priceTextNode) priceTextNode.nodeValue = originalPriceText; cardRotator.style.transform = `rotateY(${isFlipped ? 180 : 0}deg)`; return; } // Affiche le prix final et change de face sans mouvement si la personne le préfère.
                window.gsap.to(cardRotator, { rotationY: isFlipped ? 180 : 0, duration: 0.78, ease: 'power3.inOut', overwrite: true, onComplete: () => { // Termine le retournement avant de révéler le prix.
                    if (!isFlipped) return; // N’anime le tarif qu’à l’ouverture du verso.
                    if (numericPrice !== null && priceTextNode) { // Fait compter uniquement les montants chiffrés déjà présents dans la carte.
                        const priceCounter = { value: 0 }; // Initialise la valeur animée à zéro.
                        window.gsap.fromTo(priceCounter, { value: 0 }, { value: numericPrice, duration: 0.9, ease: 'power2.out', onUpdate: () => { priceTextNode.nodeValue = `${Math.round(priceCounter.value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}${priceSpacing}`; } }); // Compte jusqu’au prix existant en gardant son séparateur et son unité.
                    } else { // Garde les mentions « sur devis » sous forme de texte sans inventer de chiffres.
                        window.gsap.fromTo(servicePrice, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.42, ease: 'power2.out' }); // Fait apparaître le libellé de prix sans compteur numérique.
                    } // Termine l’affichage du prix selon son format réel.
                } }); // Termine l’animation du retournement et de son prix.
            }; // Termine la fonction de retournement accessible.
            flipButton.addEventListener('click', () => { // Réagit à une pression tactile ou clavier sur le recto.
                setCardFlipped(true); // Révèle l’action existante au verso.
                serviceAction.focus(); // Place immédiatement le focus sur l’action maintenant visible.
            }); // Termine l’action d’exploration du recto.
            returnButton.addEventListener('click', () => { // Réagit au contrôle de retour du verso.
                setCardFlipped(false); // Réaffiche les détails originaux de la prestation.
                flipButton.focus(); // Replace le focus sur le contrôle qui a ouvert le verso.
            }); // Termine le retour vers le recto.
            cardBack.addEventListener('keydown', (event) => { // Permet de revenir au recto avec la touche Échap.
                if (event.key === 'Escape') { // Vérifie la commande clavier de fermeture.
                    setCardFlipped(false); // Referme le verso.
                    flipButton.focus(); // Rend le focus au contrôle d’ouverture.
                } // Termine le traitement d’Échap.
            }); // Termine le raccourci clavier de retour.
        }); // Termine la préparation des cartes interactives.
    } // Laisse les cartes en version simple si GSAP manque ou si le mouvement est réduit.
    if (serviceGsapReady && !reduceServiceMotion) { // Lance une seule cascade quand la grille arrive sous les filtres.
        const serviceGrid = servicesSection.querySelector('.wv-service-grid'); // Utilise la grille comme repère commun pour les huit cartes.
        if (serviceGrid) window.gsap.fromTo(serviceCards, { autoAlpha: 0, y: 22, scale: 0.99 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.52, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: serviceGrid, start: 'top 88%', once: true } }); // Révèle les cartes ensemble en cascade, puis les laisse fixes pendant le reste du défilement.
    } // Garde les cartes visibles et immobiles si GSAP manque ou si le mouvement est réduit.
    serviceFilterButtons.forEach((button) => { // Prépare chaque bouton à filtrer les prestations.
        button.addEventListener('click', () => { // Applique le filtre choisi au clic.
            const selectedCategory = button.dataset.serviceFilter; // Lit la catégorie sélectionnée.
            servicesSection.dataset.serviceScene = selectedCategory; // Fait basculer le décor vers l’univers de la catégorie.
            serviceFilterButtons.forEach((filterButton) => { // Actualise l’état visuel et accessible de chaque bouton.
                const isSelected = filterButton === button; // Vérifie si ce bouton est celui qui vient d’être activé.
                filterButton.classList.toggle('is-active', isSelected); // Met en évidence uniquement le filtre actif.
                filterButton.setAttribute('aria-pressed', String(isSelected)); // Annonce l’état actif aux technologies d’assistance.
            }); // Termine la mise à jour des boutons.
            serviceCards.forEach((card) => { // Parcourt les cartes sans modifier leur texte ni leurs liens.
                const matchesCategory = selectedCategory === 'all' || card.dataset.serviceCategory === selectedCategory; // Garde toutes les cartes ou seulement celles de la catégorie.
                card.hidden = !matchesCategory; // Masque les prestations qui ne correspondent pas au filtre.
            }); // Termine l’affichage des prestations filtrées.
            updateServiceFeedback(); // Confirme combien d’offres le visiteur a révélées.
            if (serviceGsapReady && !reduceServiceMotion) { // Anime la cascade uniquement si GSAP est actif et autorisé.
                const visibleCards = serviceCards.filter((card) => !card.hidden); // Prépare les seules cartes visibles.
                const visibleCardSurfaces = visibleCards.map((card) => card.querySelector('.wv-service-card-rotator') || card); // Anime la surface interne sans interrompre la timeline de scroll de la carte extérieure.
                window.gsap.fromTo(visibleCardSurfaces, { autoAlpha: 0, y: 30, filter: 'blur(5px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.65, stagger: 0.11, ease: 'power3.out', overwrite: 'auto', onComplete: () => window.ScrollTrigger.refresh() }); // Révèle les cartes en profondeur sans interrompre leur retournement puis recalcule les repères.
            } else if (serviceGsapReady) { // Met à jour les repères sans lancer de mouvement réduit.
                window.ScrollTrigger.refresh(); // Recalcule les seuils après le changement de hauteur de la grille.
            } // Termine la mise à jour animée ou immédiate de la grille.
        }); // Termine l’action de filtrage de ce bouton.
    }); // Termine la préparation des quatre boutons.
}); // Termine l’explorateur de services.

// Initialise le menu plein écran de l'accueil quand ses deux éléments sont présents.
document.addEventListener('DOMContentLoaded', () => {
    const menuButton = document.getElementById('menu-btn'); // Récupère le bouton principal du menu.
    const menuPanel = document.getElementById('full-screen-menu'); // Récupère le panneau plein écran.
    const menuLabel = document.getElementById('menu-btn-label'); // Récupère le libellé visible du bouton.
    if (!menuButton || !menuPanel || !menuLabel) return; // Laisse les autres pages sans menu inchangées.
    const setMenuOpen = (isOpen) => { // Centralise l'ouverture et la fermeture accessibles.
        document.body.classList.toggle('menu-open', isOpen); // Bloque le défilement derrière le rideau.
        menuButton.classList.toggle('is-open', isOpen); // Met à jour l'apparence du bouton.
        menuPanel.classList.toggle('is-open', isOpen); // Lance l'animation du rideau.
        menuButton.setAttribute('aria-expanded', String(isOpen)); // Annonce l'état du menu aux lecteurs d'écran.
        menuButton.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu'); // Met à jour le nom accessible.
        menuPanel.setAttribute('aria-hidden', String(!isOpen)); // Cache le panneau fermé aux technologies d'assistance.
        menuPanel.inert = !isOpen; // Empêche le focus d'entrer dans le menu fermé.
        menuLabel.textContent = isOpen ? 'Fermer' : 'Menu'; // Affiche l'action disponible.
        if (isOpen) { // Place le clavier dans le panneau lorsqu'il s'ouvre.
            const firstLink = menuPanel.querySelector('a[href^="#"]'); // Repère la première destination interne.
            window.setTimeout(() => firstLink?.focus(), 760); // Attend la fin du rideau avant de déplacer le focus.
        } else { // Rend le clavier au bouton après fermeture.
            menuButton.focus(); // Restaure le point de départ du focus.
        } // Termine le choix de focus.
    }; // Termine la fonction de bascule.
    menuButton.addEventListener('click', () => setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true')); // Ouvre ou ferme au clic.
    menuPanel.querySelectorAll('a[href^="#"]').forEach((menuLink) => { // Parcourt les liens qui mènent à une section.
        menuLink.addEventListener('click', () => setMenuOpen(false)); // Ferme le rideau après le choix d'une section.
    }); // Termine l'écoute des liens.
    document.addEventListener('keydown', (event) => { // Écoute les commandes clavier du menu.
        if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') setMenuOpen(false); // Ferme le panneau avec Échap.
    }); // Termine l'écoute du clavier.
}); // Termine l'initialisation du menu plein écran.


// Animation dynamique réversible au scroll (dans les deux sens)
document.addEventListener('DOMContentLoaded', () => {
    const reveals = document.querySelectorAll('.reveal');

    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -50px 0px',
        threshold: 0.15
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // L'élément entre dans l'écran (on l'anime)
                entry.target.classList.add('active');
            } else {
                // L'élément sort de l'écran (on retire la classe pour qu'il se ré-anime au prochain passage)
                entry.target.classList.remove('active');
            }
        });
    }, observerOptions);

    reveals.forEach(el => revealObserver.observe(el));
});


document.addEventListener("DOMContentLoaded", () => {
    // 1. Gestion du menu burger mobile
    const menuBtn = document.getElementById('menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });

        // Fermer le menu mobile lors d'un clic sur un lien
        const mobileLinks = mobileMenu.querySelectorAll('a');
        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.add('hidden');
            });
        });
    }

    // 2. Animation machine à écrire multi-phrases avec changement de couleur
const phrases = [ // Liste des phrases à taper l'une après l'autre
    { text: "créons votre présence en ligne.",      from: "#60a5fa", to: "#a5b4fc" }, // Web : dégradé bleu → indigo clair
    { text: "réalisons vos vidéos publicitaires.", from: "#c084fc", to: "#ec4899" }, // Vidéo : dégradé violet → rose
    { text: "couvrons vos événements.",            from: "#fb923c", to: "#f43f5e" }, // Événements : dégradé orange → rouge-rose
    { text: "capturons vos shootings photo.",      from: "#22d3ee", to: "#34d399" }  // Photo : dégradé cyan → vert
];

const typedTextSpan = document.getElementById("typed-text"); // Récupère l'élément qui affichera le texte tapé

if (typedTextSpan) { // Vérifie que l'élément existe pour éviter une erreur sur les autres pages

    let phraseIndex = 0;   // Indice de la phrase actuellement affichée
    let charIndex = 0;     // Nombre de caractères actuellement visibles
    let isDeleting = false; // Indique si on est en train d'effacer (true) ou d'écrire (false)

    const TYPE_SPEED = 70;       // Vitesse d'écriture en ms par caractère
    const DELETE_SPEED = 35;     // Vitesse d'effacement en ms (plus rapide que l'écriture)
    const PAUSE_AFTER_TYPE = 2200; // Pause en ms une fois la phrase complète affichée
    const PAUSE_BEFORE_NEXT = 400; // Pause en ms entre l'effacement total et la phrase suivante

    // Applique le dégradé de couleur de la phrase donnée au texte
    function applyGradient(phrase) {
        typedTextSpan.style.backgroundImage = `linear-gradient(to right, ${phrase.from}, ${phrase.to})`; // Crée le dégradé en style inline
    }

    // Si l'utilisateur préfère moins d'animations (accessibilité), on affiche la première phrase sans animation
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        applyGradient(phrases[0]);                 // Applique la couleur de la première phrase
        typedTextSpan.textContent = phrases[0].text; // Affiche la phrase entière directement
    } else {
        // Fonction principale appelée en boucle pour écrire/effacer
        function type() {
            const current = phrases[phraseIndex]; // Récupère l'objet de la phrase en cours

            if (isDeleting) { // Cas 1 : on est en phase d'effacement
                charIndex--;  // Retire un caractère visible
            } else {          // Cas 2 : on est en phase d'écriture
                charIndex++;  // Ajoute un caractère visible
            }

            typedTextSpan.textContent = current.text.substring(0, charIndex); // Affiche uniquement les charIndex premiers caractères
            applyGradient(current); // Garde la couleur de la phrase active

            let delay = isDeleting ? DELETE_SPEED : TYPE_SPEED; // Choisit la vitesse selon la phase

            if (!isDeleting && charIndex === current.text.length) { // La phrase est entièrement écrite
                isDeleting = true;       // Au prochain tour, on commencera à effacer
                delay = PAUSE_AFTER_TYPE; // On laisse le temps de lire
            } else if (isDeleting && charIndex === 0) { // La phrase est entièrement effacée
                isDeleting = false;      // Au prochain tour, on réécrira
                phraseIndex = (phraseIndex + 1) % phrases.length; // Passe à la phrase suivante, revient à 0 après la dernière
                delay = PAUSE_BEFORE_NEXT; // Petite pause avant la nouvelle phrase
            }

            setTimeout(type, delay); // Programme le prochain appel de la fonction
        }

        setTimeout(type, 1000); // Démarre l'animation 1 seconde après le chargement
    }
}
});


// 3. Animation des compteurs de chiffres clés
    const counters = document.querySelectorAll('.counter');
    let animated = false;

    function runCounters() {
        counters.forEach(counter => {
            const target = +counter.getAttribute('data-target');
            let count = 0;
            const speed = target / 30; // Vitesse de l'animation

            function updateCount() {
                count += speed;
                if (count < target) {
                    counter.innerText = Math.ceil(count);
                    setTimeout(updateCount, 40);
                } else {
                    counter.innerText = target;
                }
            }
            updateCount();
        });
    }

    // Déclenchement au scroll lorsque la section À propos est visible
    const aboutSection = document.getElementById('a-propos');
    if (aboutSection) {
        window.addEventListener('scroll', () => {
            const rect = aboutSection.getBoundingClientRect();
            if (rect.top < window.innerHeight && !animated) {
                runCounters();
                animated = true;
            }
        });
    }

    //------ Capsule -------

document.addEventListener('DOMContentLoaded', () => {
    // 1. Effet Magnétique sur les boutons ayant la classe .magnetic-btn
    const magneticBtns = document.querySelectorAll('.magnetic-btn');

    magneticBtns.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
        });

        btn.addEventListener('mouseleave', () => {
            btn.style.transform = 'translate(0px, 0px)';
        });
    });

    // 2. Met à jour la progression de lecture et le bouton de retour en haut.
    const progressTrack = document.querySelector('.wv-page-progress'); // Récupère la barre de progression ajoutée à l’index.
    const progressFill = progressTrack?.querySelector('span'); // Récupère le remplissage animé de la barre.
    const backToTopButton = document.querySelector('.wv-back-to-top'); // Récupère le raccourci pour remonter au début.
    const contactSection = document.getElementById('contact'); // Récupère le formulaire pour éviter de le masquer.
    const siteFooter = document.querySelector('.site-footer'); // Récupère le pied de page pour garder ses liens visibles.
    const lowerPageSections = new Set(); // Suit les zones où le bouton de retour doit se cacher.
    const updateScrollProgress = () => { // Calcule la progression réelle sur la hauteur totale de la page.
        if (!progressTrack || !progressFill || !backToTopButton) return; // Arrête proprement la mise à jour si la page n’a pas ces éléments.
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight; // Calcule la distance verticale encore parcourable.
        const progressRatio = scrollableHeight > 0 ? Math.min(window.scrollY / scrollableHeight, 1) : 0; // Limite la progression entre zéro et un.
        progressFill.style.transform = `scaleX(${progressRatio})`; // Remplit la barre à mesure que le visiteur avance.
        progressTrack.setAttribute('aria-valuenow', String(Math.round(progressRatio * 100))); // Annonce la progression aux technologies d’assistance.
        backToTopButton.classList.toggle('is-visible', window.scrollY > 480 && lowerPageSections.size === 0); // Affiche le raccourci hors du formulaire et du pied de page.
    }; // Termine le calcul de progression de lecture.
    if (progressTrack && progressFill && backToTopButton) { // Active les interactions seulement si leur structure est complète.
        window.addEventListener('scroll', updateScrollProgress, { passive: true }); // Suit le défilement sans bloquer le geste.
        window.addEventListener('resize', updateScrollProgress); // Recalcule la progression si la fenêtre change de taille.
        updateScrollProgress(); // Initialise la barre et l’état du bouton dès le chargement.
    } // Termine l’initialisation de la progression.
    if ('IntersectionObserver' in window && (contactSection || siteFooter)) { // Vérifie la présence du suivi visible et des zones à préserver.
        const lowerPageObserver = new IntersectionObserver((entries) => { // Observe le formulaire et le pied de page.
            entries.forEach((entry) => { // Met à jour chaque zone qui entre ou sort de l’écran.
                if (entry.isIntersecting) lowerPageSections.add(entry.target); // Cache le raccourci près du contenu bas de page.
                else lowerPageSections.delete(entry.target); // Réaffiche le raccourci une fois ces zones dépassées.
            }); // Termine la mise à jour de toutes les zones observées.
            updateScrollProgress(); // Répercute immédiatement la visibilité sur le bouton.
        }, { threshold: 0.08 }); // Déclenche le suivi dès qu’une petite partie de la zone apparaît.
        if (contactSection) lowerPageObserver.observe(contactSection); // Protège le formulaire du bouton flottant.
        if (siteFooter) lowerPageObserver.observe(siteFooter); // Protège les liens du pied de page du bouton flottant.
    } // Termine le suivi des zones basses.
});

// CONTACT Traitement JAVA

// Attend que tout le HTML soit chargé avant d'exécuter le script
document.addEventListener('DOMContentLoaded', () => {

    // ===== CONFIGURATION (zone à modifier) =====

    // Annuaire des deux destinataires possibles
    const CONTACTS = {
        web:   { name: "A.Moïse",   phone: "2290141535659", role: "développement web" }, // Toi : format international, chiffres uniquement
        media: { name: "Crisse", phone: "2290165517566", role: "Réalisateur Audiovisuel" }      // Ton frère : même format
    };

    // Table de routage : service choisi (data-service) → contact qui reçoit
    const ROUTING = {
        web:   "web",   // Développement Web → toi
        media: "media", // Vidéo & Photo → ton frère
        pack:  "web",   // Pack Synergie → toi (mets "media" pour inverser)
        other: "media"    // Autre demande → toi
    };

    const SITE_NAME = "Webvision"; // Nom du site cité dans le message

    // ===== RÉCUPÉRATION DES ÉLÉMENTS =====

    const form = document.getElementById('whatsapp-contact-form');       // Le formulaire
    if (!form) return;                                                   // Pas de formulaire sur la page : on s'arrête

    // ===== FONCTIONS =====

    // Renvoie la clé du service choisi : "web", "media", "pack" ou "other"
    function getService() {
        const checked = form.querySelector('input[name="project_type"]:checked'); // Radio coché
        return checked ? checked.dataset.service : "other";                       // Valeur neutre si rien n'est coché
    }

    // Renvoie l'objet contact du destinataire selon le service choisi
    function getRecipient() {
        const key = ROUTING[getService()] || "web"; // Cherche dans la table (web par défaut si inconnu)
        return CONTACTS[key];                       // Renvoie le contact correspondant
    }

    // Lit un champ par son id, renvoie "fallback" s'il est vide
    function readField(id, fallback = "") {
        const el = document.getElementById(id);  // Cherche le champ
        if (!el) return fallback;                // Champ absent : valeur de secours
        return el.value.trim() || fallback;      // Retire les espaces, sinon valeur de secours
    }

    // ===== ÉVÉNEMENTS =====

    // À l'envoi du formulaire
    form.addEventListener('submit', (e) => {
        e.preventDefault();                                // Empêche le rechargement de la page

        const recipient = getRecipient();                  // Destinataire final
        const service = getService();                      // Service choisi
        const checked = form.querySelector('input[name="project_type"]:checked'); // Radio coché
        const projectType = checked ? checked.value : "Autre / Demande d'information"; // Libellé du projet

        // Message construit ligne par ligne (évite les espaces parasites de l'indentation)
        const lines = [
            `Bonjour ${recipient.name} ! Je vous contacte depuis le site ${SITE_NAME}.`, // Salutation
            "",                                                                          // Ligne vide
            `*Nouveau projet :* ${projectType}`,                                          // *texte* = gras sur WhatsApp
            "----------------------------------",                                        // Séparateur
            `*Nom / Entreprise :* ${readField('user_name')}`,                            // Nom
            `*Téléphone :* ${readField('user_phone')}`,                                  // Téléphone
            `*Email :* ${readField('user_email', 'Non renseigné')}`,                     // Email ou mention par défaut
            `*Budget estimé :* ${readField('user_budget', 'Non précisé')}`,              // Budget ou mention par défaut
            "",                                                                          // Ligne vide
            "*Détails du projet :*",                                                     // Titre de la description
            readField('user_message', 'À préciser lors de l’échange')                    // Utilise un texte neutre quand la description facultative reste vide.
        ];

        if (service === "pack") {                          // Cas Pack : on signale que la partie média est concernée
            lines.push("", `_Ce projet inclut aussi la partie média : pensez à coordonner avec ${CONTACTS.media.name}._`); // _texte_ = italique
        }

        const url = `https://wa.me/${recipient.phone}?text=${encodeURIComponent(lines.join("\n"))}`; // Lien WhatsApp avec message encodé

        const win = window.open(url, '_blank');            // Tente d'ouvrir WhatsApp dans un nouvel onglet
        if (win) {                                         // Onglet ouvert avec succès
            win.opener = null;                             // Coupe le lien avec la page d'origine (sécurité)
        } else {                                           // Bloqué par le navigateur (fréquent sur mobile)
            window.location.href = url;                    // Plan B : ouverture dans l'onglet courant
        }
    });
});
