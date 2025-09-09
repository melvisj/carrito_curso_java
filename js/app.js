/* 
  Simulador de Carrito – Cursos Online
  Entrega 1 - JS Fundamentals: variables/const/arrays, funciones, condicionales, ciclos,
  nullish coalescing, funciones flecha/anonimas, métodos de arrays, objetos literales.
  Interacción por Consola + Prompt/Confirm/Alert.
*/

// ======= Configuración y Utilidades =======

// Ajustes opcionales del simulador (demuestra nullish coalescing '??')
const settings = {
  currency: "USD",
  // maxPerItem no está definido a propósito para usar '??'
};
const MAX_PER_ITEM = settings.maxPerItem ?? 5; // si no existe, cae en 5

// Helper para formatear moneda (función flecha)
const toCurrency = (n, currency = settings.currency) => 
  new Intl.NumberFormat("es-CL", { style: "currency", currency }).format(n);

// Helper: entrada segura de número
function toNumberOr(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

// ======= Catálogo (Arrays + Objetos Literales) =======

/** Catálogo base (podría venir de un JSON en el futuro) */
const catalog = [
  { id: 1, title: "JavaScript desde Cero", category: "Programación", price: 49.99, stock: 15 },
  { id: 2, title: "HTML & CSS Pro",       category: "Frontend",      price: 39.00, stock: 20 },
  { id: 3, title: "React con Proyectos",  category: "Frontend",      price: 79.00, stock: 10 },
  { id: 4, title: "Node.js y APIs",       category: "Backend",       price: 69.50, stock: 8  },
  { id: 5, title: "Bases de Datos SQL",   category: "Datos",         price: 59.90, stock: 12 },
  { id: 6, title: "Python para Data",     category: "Datos",         price: 64.00, stock: 9  },
];

/** Muestra el catálogo usando console.table (métodos/propiedades) */
function listCatalog() {
  console.table(catalog.map(c => ({
    id: c.id, title: c.title, category: c.category, price: toCurrency(c.price), stock: c.stock
  })));
}

// ======= Carrito (Objeto Literal con métodos) =======

const Cart = {
  /** @type {{id:number,title:string,price:number,qty:number}[]} */
  items: [],

  /** Agrega un curso al carrito con validaciones, condicionales y anidadas */
  add(id, qtyInput) {
    const qty = Math.max(1, toNumberOr(qtyInput ?? 1, 1)); // usa '??' y validación
    const course = catalog.find(c => c.id === Number(id));
    if (!course) {
      alert("Curso no encontrado.");
      return;
    }
    if (qty > MAX_PER_ITEM) {
      alert(`Máximo permitido por ítem: ${MAX_PER_ITEM}`);
      return;
    }
    if (qty > course.stock) {
      alert(`No hay stock suficiente. Stock actual: ${course.stock}`);
      return;
    }
    // Buscar si ya existe en carrito
    const existing = this.items.find(i => i.id === course.id);
    if (existing) {
      // Condicional anidada: control de límite y stock sumado
      const newQty = existing.qty + qty;
      if (newQty > MAX_PER_ITEM) {
        alert(`Supera el máximo por ítem (${MAX_PER_ITEM}). Cantidad actual en carrito: ${existing.qty}`);
        return;
      }
      if (newQty > course.stock) {
        alert(`Supera el stock disponible (${course.stock}).`);
        return;
      }
      existing.qty = newQty;
    } else {
      this.items.push({ id: course.id, title: course.title, price: course.price, qty });
    }
    alert(`Agregado: "${course.title}" x ${qty}\nSubtotal Carrito: ${toCurrency(this.total())}`);
  },

  /** Elimina un curso por id (ciclo + condicional) */
  remove(id) {
    // Clásico for para mostrar un ciclo distinto a map/filter
    for (let idx = 0; idx < this.items.length; idx++) {
      if (this.items[idx].id === Number(id)) {
        const removed = this.items.splice(idx, 1)[0];
        alert(`Eliminado del carrito: ${removed.title}`);
        return;
      }
    }
    alert("Ese curso no está en el carrito.");
  },

  /** Limpia el carrito */
  clear() {
    this.items = [];
    console.log("Carrito vacío.");
  },

  /** Total con reduce (función flecha anónima) */
  total: () => Cart.items.reduce((sum, it) => sum + it.price * it.qty, 0),

  /** Muestra el carrito en tabla */
  list() {
    if (this.items.length === 0) {
      console.log("Carrito vacío.");
      return;
    }
    console.table(this.items.map(i => ({
      id: i.id, title: i.title, qty: i.qty, price: toCurrency(i.price), subtotal: toCurrency(i.price * i.qty)
    })));
    console.log("Total:", toCurrency(this.total()));
  },
};

// ======= Funciones del simulador (Entradas, Procesamiento, Salidas) =======

/** 1) Buscar cursos por palabra clave */
function searchCourses() {
  const q = prompt("Ingresa una palabra para buscar (título/categoría):")?.trim() ?? "";
  if (!q) {
    alert("Búsqueda cancelada.");
    return;
  }
  const res = catalog.filter(c => 
    c.title.toLowerCase().includes(q.toLowerCase()) || 
    c.category.toLowerCase().includes(q.toLowerCase())
  );
  if (res.length === 0) {
    alert("Sin resultados.");
  } else {
    console.table(res.map(c => ({ id: c.id, title: c.title, category: c.category, price: toCurrency(c.price) })));
    alert(`Se encontraron ${res.length} resultado(s). Revisa la consola.`);
  }
}

/** 2) Filtrar por categoría (demuestra arrays + condicionales) */
function filterByCategory() {
  const categories = [...new Set(catalog.map(c => c.category))]; // únicas
  const hint = categories.map((c,i)=>`${i+1}) ${c}`).join("\n");
  const choice = prompt(`¿Qué categoría deseas?\n${hint}\n\nEscribe el nombre o el número:`);
  if (choice == null) return; // cancelado
  let cat = choice.trim();
  const idx = toNumberOr(cat, NaN) - 1;
  if (Number.isFinite(idx) && categories[idx]) cat = categories[idx];
  const res = catalog.filter(c => c.category.toLowerCase() === cat.toLowerCase());
  if (res.length === 0) {
    alert("Categoría no encontrada.");
  } else {
    console.table(res.map(c => ({ id: c.id, title: c.title, category: c.category, price: toCurrency(c.price) })));
    alert(`Filtrado por "${cat}". Revisa la consola.`);
  }
}

/** 3) Agregar al carrito (entrada -> procesamiento -> salida) */
function addFlow() {
  const id = prompt("ID del curso a agregar:");
  if (id == null) return; // cancelado
  const qty = prompt("¿Cantidad? (máx. " + MAX_PER_ITEM + ")");
  Cart.add(id, qty);
}

/** 4) Eliminar del carrito */
function removeFlow() {
  const id = prompt("ID del curso a eliminar del carrito:");
  if (id == null) return;
  Cart.remove(id);
}

/** 5) Checkout con cupón y confirmación (condicionales anidados) */
function checkout() {
  if (Cart.items.length === 0) {
    alert("Tu carrito está vacío.");
    return;
  }
  const coupon = prompt("¿Tienes un cupón? (Opcional)\n- Usa 'JS10' para 10% OFF");
  const sub = Cart.total();
  let discount = 0;

  if (coupon && coupon.toUpperCase().trim() === "JS10") {
    discount = sub * 0.10;
  }

  // Simular impuestos simples con un 'for' (1 IVA) para demostrar ciclo clásico
  let taxes = 0;
  const taxRates = [0.19]; // IVA 19%
  for (let i = 0; i < taxRates.length; i++) {
    taxes += (sub - discount) * taxRates[i];
  }

  const total = sub - discount + taxes;
  const ok = confirm(
    `Resumen de compra:\n` +
    `Subtotal: ${toCurrency(sub)}\n` +
    (discount > 0 ? `Descuento: -${toCurrency(discount)}\n` : ``) +
    `Impuestos: ${toCurrency(taxes)}\n` +
    `---------------------------\n` +
    `TOTAL: ${toCurrency(total)}\n\n` +
    `¿Confirmar compra?`
  );
  if (ok) {
    alert("¡Gracias por tu compra! Recibirás acceso a tus cursos por email.");
    Cart.clear();
  } else {
    alert("Compra cancelada.");
  }
}

// ======= Menú principal (while + switch) =======

function startSimulator() {
  alert("Bienvenido/a al Simulador de Carrito (Cursos Online).");
  let running = true;
  while (running) {
    const option = prompt(
      "Menú principal:\n" +
      "1) Ver catálogo\n" +
      "2) Buscar cursos (por palabra)\n" +
      "3) Filtrar por categoría\n" +
      "4) Agregar al carrito\n" +
      "5) Ver carrito\n" +
      "6) Eliminar del carrito\n" +
      "7) Checkout (con cupón)\n" +
      "0) Salir"
    );
    if (option === null) { // usuario canceló
      running = false;
      break;
    }
    switch (option.trim()) {
      case "1":
        listCatalog();
        break;
      case "2":
        searchCourses();
        break;
      case "3":
        filterByCategory();
        break;
      case "4":
        addFlow();
        break;
      case "5":
        Cart.list();
        break;
      case "6":
        removeFlow();
        break;
      case "7":
        checkout();
        break;
      case "0":
        running = false;
        break;
      default:
        alert("Opción no válida.");
    }
  }
  alert("Simulador finalizado. Puedes reiniciar ejecutando startSimulator() en la consola.");
}

// Inicio opcional automático (Confirm)
window.addEventListener("DOMContentLoaded", () => {
  console.log("Simulador listo. Escribe startSimulator() para comenzar si no inicias automáticamente.");
  const auto = confirm("¿Deseas iniciar el simulador ahora?");
  if (auto) startSimulator();
});
