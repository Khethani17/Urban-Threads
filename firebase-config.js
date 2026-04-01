

var firebaseConfig = {
  apiKey:            "AIzaSyBNpiEXNcAVuFsnVKue_Kg-v2ASde-pLEU",
  authDomain:        "urbanthreadsonlinestore.firebaseapp.com",
  projectId:         "urbanthreadsonlinestore",
  storageBucket:     "urbanthreadsonlinestore.firebasestorage.app",
  messagingSenderId: "402138783961",
  appId:             "1:402138783961:web:d6a2aa5c25a91918769ec8"
};


firebase.initializeApp(firebaseConfig);


var auth = firebase.auth();
var db   = firebase.firestore();


function initNavbar() {
  var emailEl   = document.getElementById('nav-user-email');
  var loginBtn  = document.getElementById('nav-login-btn');
  var signupBtn = document.getElementById('nav-signup-btn');
  var logoutBtn = document.getElementById('nav-logout-btn');

 
  if (logoutBtn) logoutBtn.style.display = 'none';

  
  auth.onAuthStateChanged(function(user) {
    if (user) {
      // User is logged in
      if (emailEl)   emailEl.textContent       = user.email;
      if (loginBtn)  loginBtn.style.display    = 'none';
      if (signupBtn) signupBtn.style.display   = 'none';
      if (logoutBtn) logoutBtn.style.display   = 'inline-block';
    } else {
      // User is logged out
      if (emailEl)   emailEl.textContent       = '';
      if (loginBtn)  loginBtn.style.display    = 'inline-block';
      if (signupBtn) signupBtn.style.display   = 'inline-block';
      if (logoutBtn) logoutBtn.style.display   = 'none';
    }
  });

  // Logout button click
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function() {
      auth.signOut().then(function() {
        window.location.href = 'index.html';
      });
    });
  }
}


function showToast(message, type) {
  // Create container if it doesn't exist
  var container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  
  var toast = document.createElement('div');
  toast.className = 'toast';
  if (type) {
    toast.className = 'toast ' + type;
  }
  toast.textContent = message;
  container.appendChild(toast);


  setTimeout(function() {
    toast.remove();
  }, 3500);
}


function addToCart(product, button) {
  var user = auth.currentUser;

  // Not logged in — go to login page
  if (!user) {
    window.location.href = 'login.html?tab=login';
    return;
  }

  // Disable button while adding
  button.disabled = true;
  button.textContent = 'Adding...';

  // Check if item already in cart
  var cartRef = db.collection('users').doc(user.uid).collection('cart').doc(product.id);

  cartRef.get()
    .then(function(doc) {
      if (doc.exists) {
        // Item already in cart — increase quantity
        return cartRef.update({ quantity: doc.data().quantity + 1 });
      } else {
        // New item — add to cart
        return cartRef.set({
          name:     product.name,
          price:    product.price,
          imageURL: product.imageURL,
          category: product.category,
          quantity: 1,
          addedAt:  firebase.firestore.FieldValue.serverTimestamp()
        });
      }
    })
    .then(function() {
      button.textContent = '✓ Added!';
      showToast(product.name + ' added to cart!', 'success');

      // Reset button after 2 seconds
      setTimeout(function() {
        button.textContent = 'Add to Cart';
        button.disabled = false;
      }, 2000);
    })
    .catch(function(error) {
      console.log('Error adding to cart:', error);
      button.textContent = 'Add to Cart';
      button.disabled = false;
      showToast('Could not add to cart. Try again.', 'error');
    });
}


function seedProductsIfEmpty() {
  return db.collection('products').limit(1).get()
    .then(function(snapshot) {

      // Products already exist, do nothing
      if (!snapshot.empty) return;

      // Sample products to add
      var products = [
        {
          name:        'Oversized Fleece Hoodie',
          price:       499,
          category:    'Hoodies',
          description: 'Ultra-soft cotton-fleece in a relaxed oversized fit.',
          imageURL:    'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600&auto=format&fit=crop'
        },
        {
          name:        'Zip-Up Street Hoodie',
          price:       549,
          category:    'Hoodies',
          description: 'Full-zip heavyweight hoodie with an embroidered logo.',
          imageURL:    'https://images.unsplash.com/photo-1620799139507-2a76f79a2f4d?w=600&auto=format&fit=crop'
        },
        {
          name:        'Vintage Graphic Tee',
          price:       299,
          category:    'T-Shirts',
          description: 'Washed-out graphic print on a loose-fit boxy tee.',
          imageURL:    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&auto=format&fit=crop'
        },
        {
          name:        'Drop-Shoulder Tee',
          price:       249,
          category:    'T-Shirts',
          description: 'Clean essential tee with a dropped shoulder seam.',
          imageURL:    'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&auto=format&fit=crop'
        },
        {
          name:        'Air Foam Low-Top',
          price:       1299,
          category:    'Sneakers',
          description: 'Lightweight foam sole with a breathable mesh upper.',
          imageURL:    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop'
        },
        {
          name:        'Platform Chunky Sneaker',
          price:       1499,
          category:    'Sneakers',
          description: 'Bold platform sole. Makes a statement with every step.',
          imageURL:    'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600&auto=format&fit=crop'
        },
        {
          name:        'Chunky Chain Necklace',
          price:       199,
          category:    'Accessories',
          description: 'Stainless steel Cuban link chain with gold-tone finish.',
          imageURL:    'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop'
        },
        {
          name:        'Urban Snapback Cap',
          price:       249,
          category:    'Accessories',
          description: 'Six-panel structured cap with an embroidered logo patch.',
          imageURL:    'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=600&auto=format&fit=crop'
        }
      ];

      // Add all products at once
      var batch = db.batch();
      for (var i = 0; i < products.length; i++) {
        var ref = db.collection('products').doc();
        var productWithDate = {};
        for (var key in products[i]) {
          productWithDate[key] = products[i][key];
        }
        productWithDate.createdAt = firebase.firestore.FieldValue.serverTimestamp();
        batch.set(ref, productWithDate);
      }

      return batch.commit().then(function() {
        console.log('8 sample products added to Firestore!');
      });

    });
}
