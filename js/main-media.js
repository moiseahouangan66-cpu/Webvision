// Animation d'apparition au scroll : une fois par défaut, réversible avec data-repeat
document.addEventListener('DOMContentLoaded', () => {

    const reveals = document.querySelectorAll('.reveal'); // Récupère tous les éléments portant la classe .reveal
    if (!reveals.length) return;                          // Aucun élément sur cette page : on s'arrête proprement

    // Navigateur ancien sans IntersectionObserver : on affiche tout directement pour ne rien cacher
    if (!('IntersectionObserver' in window)) {
        reveals.forEach(el => el.classList.add('active')); // Rend chaque élément visible immédiatement
        return;                                            // Fin du script
    }

    // Applique le délai personnalisé (data-delay="150") sous forme de variable CSS
    reveals.forEach(el => {
        if (el.dataset.delay) {                                           // Si l'élément a un data-delay
            el.style.setProperty('--reveal-delay', `${el.dataset.delay}ms`); // Transmet la valeur au CSS
        }
    });

    // Réglages de l'observateur
    const observerOptions = {
        root: null,                         // Observe par rapport à la fenêtre du navigateur
        rootMargin: '0px 0px -8% 0px',      // L'animation démarre un peu avant le bas de l'écran
        threshold: 0.1                      // Se déclenche dès que 10% de l'élément est visible
    };

    // Création de l'observateur : appelé à chaque fois qu'un élément entre ou sort de l'écran
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {                                // Traite chaque élément concerné
            const el = entry.target;                              // L'élément HTML observé
            const repeat = el.hasAttribute('data-repeat');        // true si l'élément doit s'animer dans les deux sens

            if (entry.isIntersecting) {                           // L'élément entre dans l'écran
                el.classList.add('active');                       // Déclenche l'animation (voir CSS)
                if (!repeat) observer.unobserve(el);              // Mode normal : on arrête de l'observer
            } else if (repeat) {                                  // L'élément sort de l'écran ET il est en mode réversible
                el.classList.remove('active');                    // Retire la classe pour qu'il se ré-anime
            }
        });
    }, observerOptions);

    reveals.forEach(el => revealObserver.observe(el));            // Démarre l'observation de chaque élément
});

// ==================== FILTRES DYNAMIQUES DES RÉALISATIONS ====================
const filterButtons = document.querySelectorAll('.filter-btn'); // Tous les boutons de catégorie
const mediaItems = document.querySelectorAll('.media-item');    // Toutes les cartes de projets

filterButtons.forEach(btn => {                                  // Pour chaque bouton de filtre
    btn.addEventListener('click', () => {                       // Au clic sur ce bouton

        // Retirer le style "actif" de tous les boutons
        filterButtons.forEach(b => {
            b.classList.remove('active', 'bg-brandGreen', 'text-black', 'shadow-lg', 'shadow-brandGreen/20'); // Enlève le style actif
            b.classList.add('bg-brandCard', 'text-gray-300', 'border', 'border-white/10');                    // Remet le style inactif
            b.setAttribute('aria-pressed', 'false'); // Signale que le bouton n’est pas le filtre sélectionné.
        });

        // Activer le bouton cliqué
        btn.classList.remove('bg-brandCard', 'text-gray-300', 'border', 'border-white/10'); // Retire le style inactif
        btn.classList.add('active', 'bg-brandGreen', 'text-black', 'shadow-lg', 'shadow-brandGreen/20'); // Applique le style actif
        btn.setAttribute('aria-pressed', 'true'); // Signale le filtre sélectionné aux technologies d’assistance.

        const filterValue = btn.getAttribute('data-filter');    // Catégorie demandée : all, pub, fitness, evenement ou photo

        mediaItems.forEach(item => {                            // Pour chaque carte
            clearTimeout(item._filterTimer);                    // Annule le timer d'un clic précédent
            item.style.transitionDelay = '0ms';                 // Supprime le délai de cascade du reveal

            const matches = filterValue === 'all' || item.getAttribute('data-category') === filterValue; // true si la carte appartient à la catégorie

            if (matches) {                                      // La carte doit être visible
                item.style.display = 'block';                   // La remet dans la grille
                item._filterTimer = setTimeout(() => {          // Après un court instant
                    item.style.opacity = '';                    // Efface l'opacité inline : le CSS reveal reprend la main
                    item.style.transform = '';                  // Efface le transform inline
                }, 50);
            } else {                                            // La carte doit disparaître
                item.style.opacity = '0';                       // Fondu vers l'invisible
                item.style.transform = 'scale(0.95)';           // Léger rétrécissement
                item._filterTimer = setTimeout(() => {          // Une fois le fondu bien avancé
                    item.style.display = 'none';                // Retire la carte de la grille
                }, 300);
            }
        });
    });
});


// ==================== GESTION DE LA MODALE & DES GALERIES MULTIPLES ====================
const modal = document.getElementById('media-modal');                         // Le calque plein écran de la modale
const closeModal = document.getElementById('close-modal');                    // Bouton de fermeture (croix)
const modalVideoContainer = document.getElementById('modal-video-container'); // Zone affichée pour une vidéo
const modalVideoPlayer = document.getElementById('modal-video-player');       // Lecteur vidéo
const modalPhotoContainer = document.getElementById('modal-photo-container'); // Zone affichée pour une galerie photo
const modalActiveImg = document.getElementById('modal-active-img');           // Grande photo active
const modalNextImg = document.getElementById('modal-next-img');               // Photo suivante qui suit le mouvement du doigt
const modalTitle = document.getElementById('modal-project-title');            // Titre dans la zone vidéo
const modalHeading = document.getElementById('modal-title');                  // Titre sous la modale (utilisé pour les photos)
const modalCounter = document.getElementById('modal-counter');                // Compteur "Photo 1 sur 12"
const modalThumbnails = document.getElementById('modal-thumbnails');          // Barre de miniatures
const prevPhotoBtn = document.getElementById('prev-photo');                   // Bouton photo précédente
const nextPhotoBtn = document.getElementById('next-photo');                   // Bouton photo suivante

let currentPhotoIndex = 0;   // Indice de la photo affichée
let currentPhotoList = [];   // Liste des photos du projet ouvert
let closeTimer = null;       // Timer de fermeture (annulé si on rouvre la modale très vite)
let photoSwipePointerId = null; // Identifiant du toucher ou du pointeur qui déplace la photo
let photoSwipeStartX = 0; // Position horizontale initiale du geste
let photoSwipeStartY = 0; // Position verticale initiale du geste
let photoSwipeDeltaX = 0; // Distance horizontale parcourue pendant le geste
let photoSwipeAxis = null; // Axe choisi pour distinguer un glissement photo d’un geste vertical
let photoSwipeAnimating = false; // Empêche un nouveau geste pendant la transition de photo

// Base de données des projets ouverts par identifiant (galeries photo)
const projectDatabase = {
    'projet-pub-1': {
        type: 'video',
        title: 'Hôtel Maison Rouge — Cotonou', // Titre de la vidéo transmis par le propriétaire
        src: 'assets/videos/compresse/hotel-maison-rouge-cotonou-fi.mp4' // Fichier vidéo local compressé pour une lecture fluide dans la modale
    },
    'projet-shooting-1': { // Définit la première galerie photo fournie.
        type: 'photos', // Conserve le type de projet attendu par la modale.
        title: 'Séance de shooting portrait mode & artistique', // Garde le titre déjà présent et cohérent avec les images.
        images: [ // Liste les cinq photos du dossier projet1.
            'assets/image/projet1/WhatsApp%20Image%202026-12-05%20at%2005.01.29%20(1).jpeg', // Utilise la couverture affichée sur la carte.
            'assets/image/projet1/WhatsApp%20Image%202026-12-05%20at%2005.01.29.jpeg', // Ajoute la photo suivante de la série.
            'assets/image/projet1/WhatsApp%20Image%202026-12-05%20at%2005.01.29%20(2).jpeg', // Ajoute la troisième photo de la série.
            'assets/image/projet1/WhatsApp%20Image%202026-12-05%20at%2005.01.29%20(3).jpeg', // Ajoute la quatrième photo de la série.
            'assets/image/projet1/WhatsApp%20Image%202026-12-05%20at%2005.01.29%20(4).jpeg' // Termine la série avec la cinquième photo.
        ] // Termine la première galerie.
    }, // Termine le premier projet photo.
    'projet-shooting-2': { // Définit la deuxième galerie photo fournie.
        type: 'photos', // Conserve le type de projet attendu par la modale.
        title: '[Titre du projet]', // Laisse le vrai nom à fournir plutôt que d’inventer un titre.
        images: [ // Liste les cinq photos du dossier projet2.
            'assets/image/projet2/WhatsApp%20Image%202026-12-05%20at%2005.01.30.jpeg', // Utilise la couverture affichée sur la carte.
            'assets/image/projet2/WhatsApp%20Image%202026-12-05%20at%2005.01.30%20(1).jpeg', // Ajoute la deuxième photo de la série.
            'assets/image/projet2/WhatsApp%20Image%202026-12-05%20at%2005.01.30%20(2).jpeg', // Ajoute la troisième photo de la série.
            'assets/image/projet2/WhatsApp%20Image%202026-12-05%20at%2005.01.30%20(3).jpeg', // Ajoute la quatrième photo de la série.
            'assets/image/projet2/WhatsApp%20Image%202026-12-05%20at%2005.01.30%20(4).jpeg' // Termine la série avec la cinquième photo.
        ] // Termine la deuxième galerie.
    }, // Termine le deuxième projet photo.
    'projet-shooting-3': { // Définit la troisième galerie photo fournie.
        type: 'photos', // Conserve le type de projet attendu par la modale.
        title: '[Titre du projet]', // Laisse le vrai nom à fournir plutôt que d’inventer un titre.
        images: [ // Liste les cinq photos du dossier projet3.
            'assets/image/projet3/WhatsApp%20Image%202026-12-05%20at%2005.01.28%20-%20Copie.jpeg', // Utilise la couverture affichée sur la carte.
            'assets/image/projet3/WhatsApp%20Image%202026-12-05%20at%2005.01.28%20(1).jpeg', // Ajoute la deuxième photo de la série.
            'assets/image/projet3/WhatsApp%20Image%202026-12-05%20at%2005.01.28%20(2).jpeg', // Ajoute la troisième photo de la série.
            'assets/image/projet3/WhatsApp%20Image%202026-12-05%20at%2005.01.28%20(3).jpeg', // Ajoute la quatrième photo de la série.
            'assets/image/projet3/WhatsApp%20Image%202026-12-05%20at%2005.01.28%20(4).jpeg' // Termine la série avec la cinquième photo.
        ] // Termine la troisième galerie.
    }
};

// Ouverture de la modale. Deux façons de l'appeler :
//   openProjectModal('projet-shooting-1')                          -> projet défini dans projectDatabase
//   openProjectModal('chemin.mp4', 'Titre')                       -> vidéo locale lue dans la modale
function openProjectModal(projectIdOrSrc, titleArg) { // Ouvre une galerie connue ou une vidéo locale depuis une carte.
    let project = projectDatabase[projectIdOrSrc];       // 1) Cherche d'abord un projet portant cet identifiant

    if (!project) {                                      // 2) Pas dans la base : appel direct depuis une carte vidéo
        if (!titleArg) {                                 // Ni identifiant connu ni titre : appel invalide
            console.warn(`openProjectModal : projet "${projectIdOrSrc}" introuvable dans projectDatabase.`); // Message utile pour le développeur
            return;                                      // On s'arrête sans planter
        }
        project = { type: 'video', title: titleArg, src: projectIdOrSrc }; // Construit la fiche du fichier vidéo local.
    }

    clearTimeout(closeTimer);                            // Annule une fermeture en cours si on rouvre immédiatement
    modalTitle.textContent = project.title;              // Titre dans la zone vidéo
    modalHeading.textContent = project.type === 'photos' ? project.title : ''; // Titre sous la modale : seulement pour les photos
    modal.classList.remove('hidden');                    // Affiche la modale
    modal.classList.add('flex');                         // Flex pour centrer le contenu
    setTimeout(() => { modal.classList.remove('opacity-0'); }, 10); // Lance le fondu d'apparition

    if (project.type === 'video') {                      // ----- Cas d’une vidéo locale lue dans la modale -----
        modalVideoContainer.classList.remove('hidden');  // Montre la zone vidéo
        modalPhotoContainer.classList.add('hidden');     // Cache la zone photo
        modalThumbnails.innerHTML = '';                  // Pas de miniatures pour une vidéo
        modalVideoPlayer.classList.remove('hidden'); // Affiche le lecteur vidéo local.
        modalVideoPlayer.src = project.src; // Charge le fichier choisi uniquement à l’ouverture.
        modalVideoPlayer.load(); // Lance le chargement du fichier dans la modale.
        modalCounter.textContent = ''; // Retire le texte sous le lecteur pour laisser la vidéo au premier plan.
    } else if (project.type === 'photos') {              // ----- Cas galerie photo -----
        modalVideoPlayer.pause();                        // Coupe toute vidéo restée en lecture
        modalVideoContainer.classList.add('hidden');     // Cache la zone vidéo
        modalPhotoContainer.classList.remove('hidden');  // Montre la zone photo
        currentPhotoList = project.images;               // Charge les photos du projet
        currentPhotoIndex = 0;                           // Repart de la première
        updateActivePhoto();                             // Affiche la photo + compteur
        buildThumbnails();                               // Construit la barre de miniatures
    }
}

// Fermeture de la modale
function closeProjectModal() {
    modal.classList.add('opacity-0');                    // Fondu de disparition
    if (modalVideoPlayer) {                              // Si le lecteur existe
        modalVideoPlayer.pause();                        // Stoppe le son immédiatement
        modalVideoPlayer.removeAttribute('src');         // Détache la vidéo
        modalVideoPlayer.load();                         // Réinitialise le lecteur
    }
    clearTimeout(closeTimer);                            // Évite deux timers cumulés
    closeTimer = setTimeout(() => {                      // Attend la fin du fondu (300 ms)
        modal.classList.remove('flex');                  // On retire le flex
        modal.classList.add('hidden');                   // On remet hidden pour cacher la modale
    }, 300);
}

// Compatibilité : anciens noms de fonctions, redirigés vers le système unique ci-dessus
function openMediaModal(videoSrc, title) { openProjectModal(videoSrc, title); } // Garde l’ancien alias sans proposer de lien externe.
function closeMediaModal() { closeProjectModal(); }                                                          // Même comportement que closeProjectModal

if (closeModal) closeModal.addEventListener('click', closeProjectModal);                        // Croix = fermer
window.addEventListener('click', (e) => { if (e.target === modal) closeProjectModal(); });      // Clic sur le fond = fermer

function updateActivePhoto() {
    resetPhotoSwipe(); // Replace les calques de glissement avant toute navigation par bouton ou miniature.
    modalActiveImg.src = currentPhotoList[currentPhotoIndex];                                    // Affiche la photo courante
    modalCounter.textContent = `Photo ${currentPhotoIndex + 1} sur ${currentPhotoList.length}`;  // Met à jour le compteur

    // Mettre en valeur la miniature active
    const thumbs = modalThumbnails.querySelectorAll('img');
    thumbs.forEach((thumb, idx) => {
        if (idx === currentPhotoIndex) {
            thumb.classList.add('border-brandGreen', 'scale-105');
            thumb.classList.remove('border-transparent', 'opacity-60');
        } else {
            thumb.classList.remove('border-brandGreen', 'scale-105');
            thumb.classList.add('border-transparent', 'opacity-60');
        }
    });
}

function buildThumbnails() {
    modalThumbnails.innerHTML = '';                                                              // Vide l'ancienne barre
    currentPhotoList.forEach((imgSrc, idx) => {                                                  // Une miniature par photo
        const thumb = document.createElement('img');
        thumb.src = imgSrc;
        thumb.className = 'w-20 h-14 object-cover rounded-xl cursor-pointer border-2 border-transparent opacity-60 hover:opacity-100 transition-all shrink-0';
        thumb.addEventListener('click', () => {                                                  // Clic = aller à cette photo
            currentPhotoIndex = idx;
            updateActivePhoto();
        });
        modalThumbnails.appendChild(thumb);
    });
}

// Navigation Suivant / Précédent (réutilisée par les boutons ET le clavier)
function showNextPhoto() {
    currentPhotoIndex = (currentPhotoIndex + 1) % currentPhotoList.length;                       // Boucle à la première après la dernière
    updateActivePhoto();
}
function showPrevPhoto() {
    currentPhotoIndex = (currentPhotoIndex - 1 + currentPhotoList.length) % currentPhotoList.length; // Boucle à la dernière avant la première
    updateActivePhoto();
}

if (nextPhotoBtn) nextPhotoBtn.addEventListener('click', showNextPhoto); // Bouton suivant
if (prevPhotoBtn) prevPhotoBtn.addEventListener('click', showPrevPhoto); // Bouton précédent

function resetPhotoSwipe() { // Remet les deux photos à leur position de repos.
    modalActiveImg.style.transition = ''; // Rend la transition CSS normale à la photo active.
    modalActiveImg.style.transform = ''; // Replace la photo active au centre.
    modalActiveImg.style.opacity = ''; // Restaure l’opacité de la photo active.
    modalNextImg.style.transition = ''; // Rend la transition CSS normale à la photo suivante.
    modalNextImg.style.transform = 'translateX(100%)'; // Replace la photo suivante hors cadre à droite.
    modalNextImg.style.opacity = '0'; // Cache la photo suivante au repos.
    modalNextImg.removeAttribute('src'); // Libère la photo de prévisualisation précédente.
    delete modalNextImg.dataset.photoIndex; // Autorise le prochain geste à charger la bonne photo.
    photoSwipePointerId = null; // Libère le pointeur précédent.
    photoSwipeDeltaX = 0; // Réinitialise la distance du geste.
    photoSwipeAxis = null; // Réinitialise la direction du geste.
    photoSwipeAnimating = false; // Autorise le prochain glissement.
} // Termine la remise à zéro de la photo déplacée.

modalPhotoContainer.addEventListener('pointerdown', (event) => { // Démarre le suivi lorsque la personne touche la photo.
    if (modalPhotoContainer.classList.contains('hidden') || photoSwipeAnimating || event.target !== modalActiveImg) return; // Ignore les boutons, les vidéos et les transitions en cours.
    photoSwipePointerId = event.pointerId; // Mémorise le toucher actif.
    photoSwipeStartX = event.clientX; // Mémorise le point de départ horizontal.
    photoSwipeStartY = event.clientY; // Mémorise le point de départ vertical.
    photoSwipeDeltaX = 0; // Démarre le geste sans déplacement.
    photoSwipeAxis = null; // Attend de connaître l’axe du geste.
    modalActiveImg.setPointerCapture(event.pointerId); // Continue à suivre le doigt même s’il dépasse l’image.
}); // Termine l’écoute du début de geste.

modalPhotoContainer.addEventListener('pointermove', (event) => { // Déplace la photo sous le doigt.
    if (event.pointerId !== photoSwipePointerId || photoSwipeAnimating) return; // Ignore les autres pointeurs et les transitions.
    const deltaX = event.clientX - photoSwipeStartX; // Calcule le déplacement horizontal actuel.
    const deltaY = event.clientY - photoSwipeStartY; // Calcule le déplacement vertical actuel.
    if (!photoSwipeAxis && Math.max(Math.abs(deltaX), Math.abs(deltaY)) > 8) photoSwipeAxis = Math.abs(deltaX) > Math.abs(deltaY) ? 'horizontal' : 'vertical'; // Choisit l’axe dominant après un petit seuil.
    if (photoSwipeAxis !== 'horizontal') return; // Laisse les gestes verticaux suivre leur comportement naturel.
    photoSwipeDeltaX = deltaX; // Conserve le déplacement pour décider du changement de photo.
    const direction = deltaX < 0 ? 1 : -1; // Choisit la photo suivante ou précédente selon le sens du doigt.
    const nextIndex = (currentPhotoIndex + direction + currentPhotoList.length) % currentPhotoList.length; // Calcule la photo qui entre dans le cadre.
    if (modalNextImg.dataset.photoIndex !== String(nextIndex)) { // Charge une seule fois la prévisualisation correspondant au geste.
        modalNextImg.src = currentPhotoList[nextIndex]; // Affiche la photo qui suit le doigt.
        modalNextImg.dataset.photoIndex = String(nextIndex); // Mémorise l’index déjà chargé.
    } // Termine la préparation de la photo suivante.
    modalNextImg.style.transition = 'none'; // Aligne la prévisualisation exactement sur le déplacement.
    modalActiveImg.style.transition = 'none'; // Retire l’inertie pendant que la photo suit le doigt.
    modalActiveImg.style.transform = `translateX(${deltaX}px) rotate(${deltaX * 0.018}deg)`; // Déplace légèrement la photo active sous la main.
    modalActiveImg.style.opacity = String(Math.max(0.58, 1 - Math.abs(deltaX) / 850)); // Laisse apparaître la photo suivante sans masquer l’ancienne trop tôt.
    modalNextImg.style.transform = deltaX < 0 ? `translateX(calc(100% + ${deltaX}px))` : `translateX(calc(-100% + ${deltaX}px))`; // Fait entrer la photo suivante depuis le côté du geste.
    modalNextImg.style.opacity = String(Math.min(1, Math.abs(deltaX) / 70)); // Révèle progressivement la photo qui arrive.
}); // Termine l’écoute du mouvement du doigt.

modalPhotoContainer.addEventListener('pointerup', (event) => { // Termine le geste et choisit la photo à afficher.
    if (event.pointerId !== photoSwipePointerId) return; // Ignore un relâchement qui ne correspond pas au geste actif.
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; // Respecte la préférence de mouvement réduit.
    const threshold = Math.max(56, modalPhotoContainer.clientWidth * 0.16); // Demande un déplacement net avant de changer de photo.
    const changePhoto = photoSwipeAxis === 'horizontal' && Math.abs(photoSwipeDeltaX) >= threshold; // Vérifie que le geste horizontal est assez long.
    const direction = photoSwipeDeltaX < 0 ? 1 : -1; // Conserve le sens choisi avant de libérer le pointeur.
    photoSwipePointerId = null; // Empêche de traiter d’autres mouvements pendant la fin du geste.
    if (!changePhoto) { // Replace doucement les images si le geste est trop court ou vertical.
        const returnDuration = reducedMotion ? 0 : 200; // Coupe l’animation lorsque le mouvement réduit est demandé.
        modalActiveImg.style.transition = `transform ${returnDuration}ms ease, opacity ${returnDuration}ms ease`; // Prépare le retour de l’image active.
        modalNextImg.style.transition = `transform ${returnDuration}ms ease, opacity ${returnDuration}ms ease`; // Prépare le retour de l’image suivante.
        modalActiveImg.style.transform = ''; // Replace la photo active au centre.
        modalActiveImg.style.opacity = '1'; // Restaure l’opacité de la photo active.
        modalNextImg.style.transform = 'translateX(100%)'; // Replace la photo suivante hors du cadre.
        modalNextImg.style.opacity = '0'; // Masque la prévisualisation.
        window.setTimeout(resetPhotoSwipe, returnDuration); // Nettoie le geste après le retour visuel.
        return; // Termine le geste sans changer de photo.
    } // Termine le cas où le geste ne passe pas le seuil.
    photoSwipeAnimating = true; // Bloque un nouveau glissement pendant la transition.
    const transitionDuration = reducedMotion ? 0 : 240; // Adapte la durée à la préférence de mouvement.
    const exitDirection = photoSwipeDeltaX < 0 ? -1 : 1; // Fait sortir la photo active dans le sens du doigt.
    modalActiveImg.style.transition = `transform ${transitionDuration}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${transitionDuration}ms ease`; // Anime la photo active vers le bord.
    modalNextImg.style.transition = `transform ${transitionDuration}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${transitionDuration}ms ease`; // Anime la photo suivante jusqu’au centre.
    modalActiveImg.style.transform = `translateX(${exitDirection * modalPhotoContainer.clientWidth}px) rotate(${exitDirection * 4}deg)`; // Termine le déplacement de la photo quittée.
    modalActiveImg.style.opacity = '0'; // Termine la disparition de la photo quittée.
    modalNextImg.style.transform = 'translateX(0)'; // Positionne la photo suivante au centre.
    modalNextImg.style.opacity = '1'; // Affiche complètement la photo suivante.
    window.setTimeout(() => { // Synchronise le compteur et les miniatures avec l’image affichée.
        currentPhotoIndex = (currentPhotoIndex + direction + currentPhotoList.length) % currentPhotoList.length; // Enregistre la photo qui vient d’entrer.
        resetPhotoSwipe(); // Nettoie les deux calques après la transition.
        updateActivePhoto(); // Actualise la grande image, le compteur et la miniature active.
    }, transitionDuration + 20); // Attend la fin de la transition visible.
}); // Termine l’écoute du relâchement.

modalPhotoContainer.addEventListener('pointercancel', (event) => { // Annule proprement un geste interrompu par le navigateur.
    if (event.pointerId !== photoSwipePointerId) return; // Ignore les annulations d’un autre pointeur.
    resetPhotoSwipe(); // Replace les images sans valider un changement incomplet.
}); // Termine l’écoute de l’annulation du geste.

// Clavier : Échap ferme, flèches naviguent dans la galerie
document.addEventListener('keydown', (e) => {
    if (modal.classList.contains('hidden')) return;                      // Modale fermée : on ignore
    if (e.key === 'Escape') closeProjectModal();                         // Échap = fermer
    if (modalPhotoContainer.classList.contains('hidden')) return;        // Les flèches ne servent qu'en mode photo
    if (e.key === 'ArrowRight') showNextPhoto();                         // Flèche droite = photo suivante
    if (e.key === 'ArrowLeft') showPrevPhoto();                          // Flèche gauche = photo précédente
});


// Animation du curseur personnalisé
document.addEventListener('DOMContentLoaded', () => {
    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    document.body.appendChild(cursor);

    window.addEventListener('mousemove', (e) => {
        cursor.style.left = `${e.clientX}px`;
        cursor.style.top = `${e.clientY}px`;
    });

    document.querySelectorAll('a, button, input, select, textarea').forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hovered'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('hovered'));
    });
});

// Pilote l’iris de Média vers l’index et son ouverture à l’arrivée.
document.addEventListener('DOMContentLoaded', () => { // Attend que le masque partagé soit présent avant de préparer les liens.
    const transition = document.querySelector('.wv-page-transition'); // Récupère l’unique iris des transitions entre pages.
    if (!transition) return; // Préserve la navigation si le masque n’existe pas dans la page.
    if (document.documentElement.classList.contains('wv-page-arriving')) { // Vérifie si l’index vient d’ouvrir Média.
        transition.classList.add('is-revealing'); // Déploie l’iris pour révéler la galerie.
        window.setTimeout(() => { // Attend la fin de l’ouverture avant de retirer l’état temporaire.
            document.documentElement.classList.remove('wv-page-arriving'); // Termine le mode arrivée après la révélation.
            transition.classList.remove('is-revealing'); // Nettoie l’animation de l’iris ouvert.
        }, 270); // Synchronise le nettoyage avec l’ouverture de 250 ms et une courte marge.
    } // Termine l’ouverture de l’iris sur Média.
    document.addEventListener('click', (event) => { // Observe tous les liens de retour vers l’accueil.
        const link = event.target.closest('a[href="index.html"], a[href^="index.html#"]'); // Repère le logo, le bouton retour et les liens de pied de page.
        if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target) return; // Laisse les clics spéciaux au navigateur.
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; // Garde la navigation immédiate si les mouvements sont réduits.
        event.preventDefault(); // Attend que l’iris couvre la page avant de naviguer.
        transition.style.setProperty('--wv-transition-accent', '#4B0082'); // Teinte l’arrivée sur l’index avec son aubergine.
        transition.style.setProperty('--wv-transition-glow', 'rgb(212 175 55 / 0.3)'); // Ajoute un halo doré discret de l’univers Webvision.
        transition.style.setProperty('--wv-transition-halo', 'rgb(192 192 192 / 0.14)'); // Ajoute un reflet argenté discret propre à l’index.
        try { sessionStorage.setItem('wvTransitionTarget', 'index'); } catch (error) { /* La couverture reste visible même sans stockage. */ } // Prépare l’ouverture de l’iris à l’arrivée sur l’index.
        transition.classList.add('is-covering'); // Referme l’iris avant le changement de page.
        window.setTimeout(() => { window.location.href = link.href; }, 170); // Navigue juste après la couverture de 150 ms.
    }); // Termine l’interception des liens vers l’index.
}); // Termine la transition de Média vers l’index.


// Attend que tout le HTML soit chargé avant d'exécuter le script
document.addEventListener('DOMContentLoaded', () => {

    // ===== CONFIGURATION (zone à modifier) =====

    const WHATSAPP_NUMBER = "2290165517566"; // WhatsApp de ton frère : indicatif pays + numéro, chiffres uniquement (229 = Bénin)
    const RECIPIENT_NAME = "Prénom Frère";   // Prénom utilisé dans la salutation
    const SITE_NAME = "Webvision";           // Nom du site cité dans le message

    // ===== RÉCUPÉRATION DU FORMULAIRE =====

    const form = document.getElementById('whatsapp-form'); // Le formulaire de la page média
    if (!form) return;                                     // Formulaire absent : on s'arrête sans erreur

    // ===== FONCTION UTILITAIRE =====

    // Lit un champ par son id ; renvoie "fallback" si le champ n'existe pas ou est vide
    function readField(id, fallback = "") {
        const el = document.getElementById(id);  // Cherche le champ dans la page
        if (!el) return fallback;                // Champ introuvable : valeur de secours
        return el.value.trim() || fallback;      // Retire les espaces inutiles, sinon valeur de secours
    }

    // ===== ÉVÉNEMENT D'ENVOI =====

    form.addEventListener('submit', (e) => {
        e.preventDefault();                      // Empêche le rechargement de la page

        const checkedType = form.querySelector('input[name="client-type"]:checked'); // Radio actuellement coché
        const clientType = checkedType ? checkedType.value : "Non précisé";          // Valeur ou mention par défaut

        // Message construit ligne par ligne
        const lines = [
            `Bonjour ${RECIPIENT_NAME}, je souhaite un devis pour un projet média depuis le site ${SITE_NAME}.`, // Salutation
            "",                                                              // Ligne vide pour aérer
            `👤 *Profil :* ${clientType}`,                                    // Type de client
            `📌 *Nom :* ${readField('client-name')}`,                        // Nom saisi
            `📞 *Téléphone :* ${readField('client-phone')}`,                 // Téléphone saisi
            `🎬 *Service :* ${readField('client-service', 'Non précisé')}`,  // Service demandé
            `💰 *Budget :* ${readField('client-budget', 'Non spécifié')}`,   // Budget ou mention par défaut
            "",                                                              // Ligne vide avant la description
            `📝 *Description :*`,                                            // Titre de la description
            readField('client-desc')                                         // Description libre du client
        ];

        // encodeURIComponent protège les caractères spéciaux (&, #, %, retours à la ligne)
        const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`; // Lien WhatsApp complet

        const win = window.open(url, '_blank'); // Tente d'ouvrir WhatsApp dans un nouvel onglet
        if (win) {                              // Onglet ouvert avec succès
            win.opener = null;                  // Coupe le lien avec la page d'origine (sécurité)
        } else {                                // Bloqué par le navigateur (fréquent sur mobile)
            window.location.href = url;         // Plan B : ouverture dans l'onglet courant
        }
    });
});




// media-cinema.js : effets du design "Cinéma sombre" (aucune dépendance, indépendant de main-media.js)
document.addEventListener('DOMContentLoaded', () => {

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; // true si le visiteur veut moins d'animations
    const finePointer = window.matchMedia('(pointer: fine)').matches;                    // true sur ordinateur (souris)

    // ===== 2. COMPTEURS animés des statistiques =====
    const counters = document.querySelectorAll('[data-count]');                          // Éléments portant data-count="15"
    const runCounter = (el) => {                                                         // Anime un compteur de 0 à sa cible
        const target = parseInt(el.dataset.count, 10);                                   // Valeur finale
        if (reduceMotion) { el.textContent = target; return; }                           // Mouvement réduit : valeur directe
        const duration = 1400;                                                           // Durée en millisecondes
        const begin = performance.now();                                                 // Instant de départ
        const step = (now) => {                                                          // Image d'animation
            const p = Math.min((now - begin) / duration, 1);                             // Progression de 0 à 1
            el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));              // Ralentissement progressif (ease-out)
            if (p < 1) requestAnimationFrame(step);                                      // Continue jusqu'à la fin
        };
        requestAnimationFrame(step);                                                     // Lance l'animation
    };
    if ('IntersectionObserver' in window) {                                              // Navigateur moderne
        const io = new IntersectionObserver((entries, obs) => {                          // Observe l'entrée à l'écran
            entries.forEach(e => { if (e.isIntersecting) { runCounter(e.target); obs.unobserve(e.target); } }); // Lance une seule fois
        }, { threshold: 0.6 });                                                          // Visible à 60 %
        counters.forEach(c => io.observe(c));                                            // Observe chaque compteur
    } else {
        counters.forEach(c => { c.textContent = c.dataset.count; });                     // Ancien navigateur : valeurs directes
    }

    // ===== 3. HALO qui suit la souris sur les cartes =====
    if (finePointer) {                                                                   // Inutile sur écran tactile
        document.querySelectorAll('.mc-card').forEach(card => {                          // Pour chaque carte projet
            card.addEventListener('pointermove', (e) => {                                // Au déplacement du pointeur
                const r = card.getBoundingClientRect();                                  // Position de la carte
                card.style.setProperty('--mx', `${e.clientX - r.left}px`);               // Position X du halo
                card.style.setProperty('--my', `${e.clientY - r.top}px`);                // Position Y du halo
            });
        });
    }

    // ===== 4. INCLINAISON du cadre photo du hero =====
    const hero = document.getElementById('mc-hero');                                     // Section hero
    const frame = document.getElementById('mc-frame');                                   // Cadre photo
    if (hero && frame && finePointer && !reduceMotion) {                                 // Seulement souris + mouvement autorisé
        hero.addEventListener('pointermove', (e) => {                                    // Au déplacement dans le hero
            const x = (e.clientX / window.innerWidth - 0.5) * 2;                         // Position horizontale de -1 à 1
            const y = (e.clientY / window.innerHeight - 0.5) * 2;                        // Position verticale de -1 à 1
            frame.style.setProperty('--ry', `${x * 5}deg`);                              // Rotation horizontale (5° max)
            frame.style.setProperty('--rx', `${-y * 4}deg`);                             // Rotation verticale (4° max)
        });
        hero.addEventListener('pointerleave', () => {                                    // Quand la souris quitte le hero
            frame.style.setProperty('--ry', '0deg');                                     // Retour à plat
            frame.style.setProperty('--rx', '0deg');
        });
    }

    // ===== 5. VIDÉO showreel : retirée proprement si le fichier n'existe pas =====
    const reel = document.getElementById('mc-reel');                                     // Vidéo de fond du hero
    if (reel) {
        reel.addEventListener('error', () => reel.remove(), true);                       // Fichier introuvable : on retire la balise
        reel.querySelector('source')?.addEventListener('error', () => reel.remove());    // Erreur sur la source : idem
        if (reduceMotion) reel.pause();                                                  // Mouvement réduit : pas de lecture
    }
});
