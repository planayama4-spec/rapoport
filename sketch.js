// Sistema generativo de flores patagónicas enciclopédicas
// Las flores reaccionan al pasar el mouse por encima

// Array para almacenar las flores
let flores = [];

// Información de flores patagónicas para aspecto enciclopédico
const especiesFlores = [
  {
    nombre: "Notro",
    nombreCientifico: "Embothrium coccineum",
    colorPetalos: [255, 60, 40],
    colorCentro: [255, 204, 0],
    descripcion: "Árbol nativo de la Patagonia con flores rojas brillantes"
  },
  {
    nombre: "Amancay",
    nombreCientifico: "Alstroemeria aurea",
    colorPetalos: [255, 153, 0],
    colorCentro: [255, 120, 0],
    descripcion: "Flor amarilla-anaranjada que crece en los bosques andino-patagónicos"
  },
  {
    nombre: "Calafate",
    nombreCientifico: "Berberis microphylla",
    colorPetalos: [255, 204, 0],
    colorCentro: [255, 153, 0],
    descripcion: "Arbusto con pequeñas flores amarillas y bayas azul-violáceas"
  },
  {
    nombre: "Chilco",
    nombreCientifico: "Fuchsia magellanica",
    colorPetalos: [204, 51, 153],
    colorCentro: [102, 51, 0],
    descripcion: "Arbusto con flores colgantes de color fucsia y violeta"
  },
  {
    nombre: "Violeta Patagónica",
    nombreCientifico: "Viola maculata",
    colorPetalos: [153, 51, 255],
    colorCentro: [255, 255, 153],
    descripcion: "Pequeña flor violeta con manchas oscuras en sus pétalos"
  },
  {
    nombre: "Lupino",
    nombreCientifico: "Lupinus polyphyllus",
    colorPetalos: [51, 153, 255],
    colorCentro: [255, 255, 153],
    descripcion: "Planta con flores azules o violetas en forma de espiga"
  },
  {
    nombre: "Margarita",
    nombreCientifico: "Leucanthemum vulgare",
    colorPetalos: [255, 255, 255],
    colorCentro: [255, 204, 0],
    descripcion: "Flor con pétalos blancos y centro amarillo"
  },
  {
    nombre: "Mutisia",
    nombreCientifico: "Mutisia decurrens",
    colorPetalos: [255, 102, 102],
    colorCentro: [255, 204, 0],
    descripcion: "Enredadera con flores rosadas o anaranjadas"
  }
];

// Variables para el modo enciclopédico
let modoEnciclopedico = false;
let florSeleccionada = null;
let zoomActivado = false;
let factorZoom = 1;
let posicionZoom = { x: 0, y: 0 };
let fondoPapel = true;

function setup() {
  createCanvas(windowWidth, windowHeight);
  
  // Crear flores distribuidas por el lienzo
  for (let i = 0; i < 12; i++) {
    let x = random(width * 0.1, width * 0.9);
    let y = random(height * 0.1, height * 0.9);
    let tamano = random(60, 150);
    let numPetalos = floor(random(5, 12));
    
    // Seleccionar una especie aleatoria
    let especie = random(especiesFlores);
    
    flores.push(new Flor(x, y, tamano, numPetalos, especie));
  }
  
  // Cargar fuente para texto enciclopédico
  textFont('Georgia');
}

function draw() {
  if (fondoPapel) {
    // Fondo tipo papel de enciclopedia
    background(250, 245, 235);
    
    // Textura de papel
    drawingContext.globalAlpha = 0.03;
    for (let i = 0; i < width; i += 20) {
      for (let j = 0; j < height; j += 20) {
        noStroke();
        fill(random(0, 50));
        rect(i + random(-5, 5), j + random(-5, 5), random(1, 3), random(1, 3));
      }
    }
    drawingContext.globalAlpha = 1;
  } else {
    // Fondo con degradado de cielo patagónico
    background(200, 230, 255);
    
    // Dibujar algunas nubes
    dibujarNubes();
    
    // Dibujar algunas montañas en el fondo
    dibujarMontanas();
    
    // Dibujar el suelo
    dibujarSuelo();
  }
  
  // Si estamos en modo zoom, dibujar solo la flor seleccionada
  if (zoomActivado && florSeleccionada) {
    push();
    translate(width/2, height/2);
    scale(factorZoom);
    translate(-posicionZoom.x, -posicionZoom.y);
    
    florSeleccionada.mostrar(true);
    
    // Dibujar información enciclopédica
    dibujarInformacionEnciclopedica(florSeleccionada);
    
    pop();
  } else {
    // Actualizar y mostrar cada flor
    florSeleccionada = null;
    
    for (let flor of flores) {
      flor.actualizar();
      flor.mostrar();
      
      // Verificar si el mouse está sobre esta flor
      if (flor.mouseEncima()) {
        florSeleccionada = flor;
      }
    }
    
    // Mostrar etiqueta si el mouse está sobre una flor
    if (florSeleccionada) {
      dibujarEtiqueta(florSeleccionada);
    }
  }
  
  // Dibujar instrucciones
  fill(0);
  textSize(14);
  textAlign(LEFT);
  text("Pasa el mouse sobre las flores para verlas abrirse", 20, 30);
  text("Haz clic para ver detalles enciclopédicos", 20, 50);
  text("Presiona 'F' para cambiar el fondo", 20, 70);
  
  // Dibujar botón para salir del modo zoom
  if (zoomActivado) {
    fill(200, 0, 0);
    noStroke();
    rect(width - 40, 20, 20, 20);
    fill(255);
    textAlign(CENTER, CENTER);
    text("X", width - 30, 30);
  }
}

// Clase para crear flores con aspecto enciclopédico
class Flor {
  constructor(x, y, tamano, numPetalos, especie) {
    this.x = x;
    this.y = y;
    this.tamano = tamano;
    this.numPetalos = numPetalos;
    this.especie = especie;
    this.colorPetalos = especie.colorPetalos;
    this.colorCentro = especie.colorCentro;
    this.apertura = 0; // 0 = cerrada, 1 = abierta
    this.velocidadApertura = 0.05;
    this.abierta = false;
    this.anguloPetalos = 0;
    this.velocidadRotacion = random(-0.001, 0.001);
    this.alturaTallo = random(tamano * 1.5, tamano * 2.5);
    this.inclinacion = random(-0.1, 0.1);
    this.tiempoHover = 0;
    this.destacada = false;
    
    // Variaciones para hacer cada flor única pero más precisa
    this.variacionPetalos = [];
    for (let i = 0; i < this.numPetalos; i++) {
      this.variacionPetalos.push({
        tamano: random(0.9, 1.1),
        forma: random(0.85, 1.15)
      });
    }
    
    // Características enciclopédicas
    this.nervaduras = [];
    let numNervaduras = floor(random(3, 6));
    for (let i = 0; i < numNervaduras; i++) {
      this.nervaduras.push({
        angulo: random(0, TWO_PI),
        longitud: random(0.5, 0.9)
      });
    }
    
    // Textura de los pétalos
    this.texturaPetalos = [];
    for (let i = 0; i < 20; i++) {
      this.texturaPetalos.push({
        x: random(-0.8, 0.8),
        y: random(-0.8, 0.8),
        tamano: random(0.05, 0.1),
        opacidad: random(10, 40)
      });
    }
  }
  
  actualizar() {
    // Verificar si el mouse está cerca de la flor
    if (this.mouseEncima()) {
      this.abierta = true;
      this.tiempoHover += 0.02;
      this.destacada = true;
    } else {
      this.abierta = false;
      this.tiempoHover = max(0, this.tiempoHover - 0.01);
      this.destacada = false;
    }
    
    // Actualizar la apertura gradualmente
    if (this.abierta && this.apertura < 1) {
      this.apertura += this.velocidadApertura;
    } else if (!this.abierta && this.apertura > 0) {
      this.apertura -= this.velocidadApertura;
    }
    
    // Mantener la apertura entre 0 y 1
    this.apertura = constrain(this.apertura, 0, 1);
    
    // Rotación suave de los pétalos
    this.anguloPetalos += this.velocidadRotacion;
  }
  
  mouseEncima() {
    let d = dist(mouseX, mouseY, this.x, this.y);
    return d < this.tamano * 0.8;
  }
  
  mostrar(detallada = false) {
    push();
    translate(this.x, this.y);
    
    // Si la flor está destacada, dibujar un círculo de resaltado
    if (this.destacada || detallada) {
      noFill();
      stroke(255, 255, 200, 100);
      strokeWeight(3);
      ellipse(0, 0, this.tamano * 2.2);
    }
    
    // Dibujar tallo con más detalle para aspecto enciclopédico
    this.dibujarTallo(detallada);
    
    // Dibujar algunas hojas en el tallo
    this.dibujarHojas(detallada);
    
    // Mover al centro de la flor (arriba del tallo)
    translate(sin(this.alturaTallo * 0.02 + frameCount * 0.01) * 5 * this.inclinacion, 0);
    
    // Dibujar pétalos con aspecto enciclopédico
    this.dibujarPetalos(detallada);
    
    // Dibujar centro de la flor con más detalle
    this.dibujarCentro(detallada);
    
    pop();
  }
  
  dibujarTallo(detallada) {
    // Tallo principal
    if (detallada) {
      // Versión más detallada para modo enciclopédico
      stroke(20, 120, 20);
      strokeWeight(this.tamano * 0.04);
      noFill();
      beginShape();
      for (let i = 0; i < this.alturaTallo; i += 3) {
        let xOffset = sin(i * 0.02 + frameCount * 0.005) * 5 * this.inclinacion;
        curveVertex(xOffset, i);
      }
      endShape();
      
      // Detalles del tallo
      stroke(10, 80, 10);
      strokeWeight(1);
      for (let i = 10; i < this.alturaTallo; i += 20) {
        let xOffset = sin(i * 0.02 + frameCount * 0.005) * 5 * this.inclinacion;
        line(xOffset - 2, i, xOffset + 2, i);
      }
    } else {
      // Versión normal
      stroke(20, 150, 20);
      strokeWeight(this.tamano * 0.05);
      noFill();
      beginShape();
      for (let i = 0; i < this.alturaTallo; i += 5) {
        let xOffset = sin(i * 0.02 + frameCount * 0.01) * 5 * this.inclinacion;
        curveVertex(xOffset, i);
      }
      endShape();
    }
  }
  
  dibujarHojas(detallada) {
    // Dibujar hojas a lo largo del tallo
    let numHojas = floor(random(2, 4));
    
    for (let i = 0; i < numHojas; i++) {
      let alturaHoja = random(this.alturaTallo * 0.3, this.alturaTallo * 0.8);
      let tamanoHoja = this.tamano * random(0.2, 0.4);
      let direccion = (i % 2 == 0) ? 1 : -1;
      
      push();
      // Posición de la hoja en el tallo
      let xOffset = sin(alturaHoja * 0.02 + frameCount * 0.01) * 5 * this.inclinacion;
      translate(xOffset, alturaHoja);
      
      // Dibujar hoja con más detalle para aspecto enciclopédico
      if (detallada) {
        // Hoja más detallada
        fill(20, 120 + random(-10, 10), 20 + random(-5, 5));
        stroke(10, 80, 10);
        strokeWeight(0.5);
        
        beginShape();
        for (let a = -PI/6; a <= PI/6; a += 0.05) {
          let r = tamanoHoja * (1 - abs(a) / (PI/6));
          let x = cos(a) * r * direccion;
          let y = sin(a) * r * 0.5;
          vertex(x, y);
        }
        endShape(CLOSE);
        
        // Nervaduras de la hoja
        stroke(10, 90, 10);
        strokeWeight(0.8);
        line(0, 0, tamanoHoja * 0.8 * direccion, 0);
        
        // Nervaduras secundarias
        strokeWeight(0.3);
        for (let j = 1; j < 6; j++) {
          let pos = j / 6;
          let longitud = tamanoHoja * 0.8 * pos;
          let altura = tamanoHoja * 0.2 * sin(PI * pos);
          line(longitud * direccion * 0.2, 0, longitud * direccion, altura);
          line(longitud * direccion * 0.2, 0, longitud * direccion, -altura);
        }
      } else {
        // Hoja normal
        fill(20, 120 + random(-20, 20), 20 + random(-10, 10));
        noStroke();
        
        beginShape();
        for (let a = -PI/6; a <= PI/6; a += 0.1) {
          let r = tamanoHoja * (1 - abs(a) / (PI/6));
          let x = cos(a) * r * direccion;
          let y = sin(a) * r * 0.5;
          vertex(x, y);
        }
        endShape(CLOSE);
        
        // Nervadura principal
        stroke(20, 100, 20);
        strokeWeight(1);
        line(0, 0, tamanoHoja * 0.8 * direccion, 0);
      }
      
      pop();
    }
  }
  
  dibujarPetalos(detallada) {
    // Dibujar pétalos con aspecto enciclopédico
    for (let i = 0; i < this.numPetalos; i++) {
      push();
      
      // Calcular ángulo para cada pétalo
      let angulo = map(i, 0, this.numPetalos, 0, TWO_PI) + this.anguloPetalos;
      
      // Aplicar rotación
      rotate(angulo);
      
      // Aplicar apertura (mover pétalos hacia afuera)
      translate(this.tamano * 0.2 * this.apertura, 0);
      
      // Color del pétalo con ligera variación para aspecto natural
      let colorPetalo = [...this.colorPetalos];
      if (detallada) {
        // Menos variación para aspecto más preciso
        colorPetalo[0] = constrain(colorPetalo[0] + random(-10, 10), 0, 255);
        colorPetalo[1] = constrain(colorPetalo[1] + random(-10, 10), 0, 255);
        colorPetalo[2] = constrain(colorPetalo[2] + random(-10, 10), 0, 255);
      } else {
        colorPetalo[0] = constrain(colorPetalo[0] + random(-20, 20), 0, 255);
        colorPetalo[1] = constrain(colorPetalo[1] + random(-20, 20), 0, 255);
        colorPetalo[2] = constrain(colorPetalo[2] + random(-20, 20), 0, 255);
      }
      
      fill(colorPetalo);
      
      if (detallada) {
        // Borde del pétalo para aspecto enciclopédico
        stroke(colorPetalo[0] * 0.7, colorPetalo[1] * 0.7, colorPetalo[2] * 0.7, 150);
        strokeWeight(0.5);
      } else {
        noStroke();
      }
      
      // Dibujar pétalo con forma personalizada
      let tamPetalo = this.tamano * 0.4 * this.variacionPetalos[i].tamano;
      let anchoPetalo = this.tamano * 0.2 * this.variacionPetalos[i].forma;
      
      // Forma de pétalo que se abre con la interacción
      beginShape();
      for (let a = -PI/2; a <= PI/2; a += 0.05) {
        let r = tamPetalo * (1 - cos(a) * 0.5 * (1 - this.apertura * 0.7));
        let x = cos(a) * r;
        let y = sin(a) * r * anchoPetalo;
        vertex(x, y);
      }
      endShape(CLOSE);
      
      // Añadir textura y nervaduras para aspecto enciclopédico
      if (detallada) {
        // Nervadura central
        stroke(colorPetalo[0] * 0.7, colorPetalo[1] * 0.7, colorPetalo[2] * 0.7, 100);
        strokeWeight(0.8);
        line(0, 0, tamPetalo * 0.9, 0);
        
        // Nervaduras secundarias
        strokeWeight(0.3);
        for (let j = 0; j < 3; j++) {
          let angNervadura = map(j, 0, 2, -PI/6, PI/6);
          line(tamPetalo * 0.2, 0, tamPetalo * 0.8, sin(angNervadura) * tamPetalo * 0.3);
        }
        
        // Textura de puntos
        noStroke();
        for (let t of this.texturaPetalos) {
          fill(colorPetalo[0] * 0.7, colorPetalo[1] * 0.7, colorPetalo[2] * 0.7, t.opacidad);
          ellipse(t.x * tamPetalo, t.y * tamPetalo * anchoPetalo, t.tamano * this.tamano);
        }
      }
      
      pop();
    }
  }
  
  dibujarCentro(detallada) {
    // Centro de la flor con aspecto enciclopédico
    fill(this.colorCentro);
    
    if (detallada) {
      stroke(this.colorCentro[0] * 0.7, this.colorCentro[1] * 0.7, this.colorCentro[2] * 0.7);
      strokeWeight(0.5);
    } else {
      noStroke();
    }
    
    ellipse(0, 0, this.tamano * 0.3 * (0.5 + this.apertura * 0.5));
    
    // Detalles del centro
    if (detallada) {
      // Patrón más detallado para aspecto enciclopédico
      noStroke();
      for (let i = 0; i < 30; i++) {
        let ang = map(i, 0, 30, 0, TWO_PI);
        let radio = this.tamano * 0.12 * (0.5 + this.apertura * 0.5);
        let x = cos(ang) * radio * random(0.5, 0.9);
        let y = sin(ang) * radio * random(0.5, 0.9);
        
        fill(0, 0, 0, 150);
        ellipse(x, y, this.tamano * 0.02);
        
        // Estambres
        if (i % 3 == 0) {
          stroke(this.colorCentro[0] * 0.7, this.colorCentro[1] * 0.7, this.colorCentro[2] * 0.7);
          strokeWeight(0.8);
          let longitud = this.tamano * 0.05 * this.apertura;
          line(x, y, x + cos(ang) * longitud, y + sin(ang) * longitud);
          
          fill(this.colorCentro[0] * 0.8, this.colorCentro[1] * 0.8, this.colorCentro[2] * 0.8);
          noStroke();
          ellipse(x + cos(ang) * longitud, y + sin(ang) * longitud, this.tamano * 0.015);
        }
      }
    } else {
      // Versión simplificada
      fill(0, 0, 0, 100);
      for (let i = 0; i < 12; i++) {
        let ang = map(i, 0, 12, 0, TWO_PI);
        let x = cos(ang) * this.tamano * 0.1 * this.apertura;
        let y = sin(ang) * this.tamano * 0.1 * this.apertura;
        ellipse(x, y, this.tamano * 0.03);
      }
    }
  }
}

function dibujarEtiqueta(flor) {
  push();
  // Dibujar etiqueta con nombre de la flor
  let x = flor.x;
  let y = flor.y - flor.tamano * 0.8;
  
  // Fondo de la etiqueta
  fill(250, 250, 240, 200);
  stroke(100);
  strokeWeight(1);
  rectMode(CENTER);
  rect(x, y, 200, 40, 5);
  
  // Texto de la etiqueta
  noStroke();
  fill(0);
  textAlign(CENTER, CENTER);
  textSize(16);
  text(flor.especie.nombre, x, y - 10);
  
  textSize(12);
  textStyle(ITALIC);
  text(flor.especie.nombreCientifico, x, y + 10);
  textStyle(NORMAL);
  
  pop();
}

function dibujarInformacionEnciclopedica(flor) {
  push();
  translate(flor.x + flor.tamano * 1.5, flor.y);
  
  // Fondo para la información
  fill(250, 250, 240, 230);
  stroke(100, 80, 60);
  strokeWeight(1);
  rectMode(CORNER);
  rect(-20, -flor.tamano, 300, flor.tamano * 2, 5);
  
  // Título
  noStroke();
  fill(80, 40, 0);
  textAlign(LEFT, TOP);
  textSize(20);
  text(flor.especie.nombre, 0, -flor.tamano + 20);
  
  // Nombre científico
  textSize(16);
  textStyle(ITALIC);
  text(flor.especie.nombreCientifico, 0, -flor.tamano + 50);
  textStyle(NORMAL);
  
  // Línea separadora
  stroke(100, 80, 60);
  strokeWeight(1);
  line(0, -flor.tamano + 80, 260, -flor.tamano + 80);
  
  // Descripción
  noStroke();
  fill(40, 30, 0);
  textSize(14);
  text("Descripción:", 0, -flor.tamano + 100);
  textSize(12);
  text(flor.especie.descripcion, 0, -flor.tamano + 130, 260, 100);
  
  // Características
  textSize(14);
  text("Características:", 0, -flor.tamano + 200);
  textSize(12);
  text("- Pétalos: " + flor.numPetalos, 10, -flor.tamano + 230);
  text("- Hábitat: Bosques andino-patagónicos", 10, -flor.tamano + 250);
  text("- Floración: Primavera-Verano", 10, -flor.tamano + 270);
  
  pop();
}

function dibujarNubes() {
  fill(255, 255, 255, 100);
  noStroke();
  
  // Dibujar algunas nubes
  for (let i = 0; i < 5; i++) {
    let x = (width * i / 5 + frameCount * 0.2) % width;
    let y = height * 0.2 + sin(frameCount * 0.01 + i) * 20;
    let tamano = width * 0.15;
    
    ellipse(x, y, tamano, tamano * 0.6);
    ellipse(x + tamano * 0.4, y, tamano * 0.8, tamano * 0.5);
    ellipse(x - tamano * 0.4, y, tamano * 0.7, tamano * 0.5);
  }
}

function dibujarMontanas() {
  // Dibujar montañas en el fondo
  fill(100, 120, 150);
  noStroke();
  
  beginShape();
  vertex(0, height * 0.7);
  
  for (let x = 0; x <= width; x += width / 10) {
    let noiseFactor = noise(x * 0.003, frameCount * 0.0005);
    let y = height * 0.4 + noiseFactor * height * 0.2;
    vertex(x, y);
  }
  
  vertex(width, height * 0.7);
  endShape(CLOSE);
  
  // Segunda cadena montañosa más oscura
  fill(70, 90, 120);
  
  beginShape();
  vertex(0, height * 0.75);
  
  for (let x = 0; x <= width; x += width / 15) {
    let noiseFactor = noise(x * 0.005 + 100, frameCount * 0.0005);
    let y = height * 0.5 + noiseFactor * height * 0.2;
    vertex(x, y);
  }
  
  vertex(width, height * 0.75);
  endShape(CLOSE);
}

function dibujarSuelo() {
  // Dibujar el suelo
  fill(120, 100, 80);
  noStroke();
  rect(0, height * 0.7, width, height * 0.3);
  
  // Textura del suelo
  for (let i = 0; i < 100; i++) {
    let x = random(width);
    let y = random(height * 0.7, height);
    let tamano = random(2, 5);
    
    fill(100 + random(-20, 20), 80 + random(-20, 20), 60 + random(-20, 20));
    ellipse(x, y, tamano, tamano);
  }
}

function mousePressed() {
  // Verificar si se hizo clic en el botón de cerrar
  if (zoomActivado && mouseX > width - 40 && mouseX < width - 20 && mouseY > 20 && mouseY < 40) {
    zoomActivado = false;
    return;
  }
  
  // Activar/desactivar zoom en la flor seleccionada
  if (florSeleccionada) {
    zoomActivado = !zoomActivado;
    if (zoomActivado) {
      factorZoom = 1.5;
      posicionZoom = { x: florSeleccionada.x, y: florSeleccionada.y };
    }
  }
}

function keyPressed() {
  // Cambiar entre fondo de papel y paisaje
  if (key === 'f' || key === 'F') {
    fondoPapel = !fondoPapel;
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}