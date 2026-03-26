let distDatos = []
let pwmDatos = []

const ctxD = document.getElementById("graficaH")   // puedes dejar el mismo id
const ctxP = document.getElementById("graficaP")


if (!ctxD || !ctxP) {
    console.error("ERROR: No se encontraron las gráficas en el HTML")
}

// ====== GRAFICAS ======
const grafD = new Chart(ctxD, {
    type: "line",
    data: {
        labels: [],
        datasets: [{
            label: "Distancia (cm)",
            data: distDatos,
            borderWidth: 2
        }]
    }
})

const grafP = new Chart(ctxP, {
    type: "line",
    data: {
        labels: [],
        datasets: [{
            label: "PWM Motor",
            data: pwmDatos,
            borderWidth: 2
        }]
    }
})

// ====== APAGAR LEDS ======
function apagar(lista) {
    lista.forEach(id => {
        const el = document.getElementById(id)
        if (el) el.classList.remove("activo")
    })
}

// ====== FUNCIÓN PRINCIPAL ======
function sistema() {

    fetch("/api/system")
    .then(r => {
        if (!r.ok) throw new Error("Respuesta HTTP inválida")
        return r.json()
    })
    .then(data => {

        console.log("DATA:", data)

        
        if (!data || data.distancia == null || data.estado == null || data.pwm == null) {
            console.warn("Datos incompletos")
            return
        }

        let dist = Number(data.distancia)
        let estado = String(data.estado).trim()
        let pwm = Number(data.pwm)

        // ====== TEXTO ======
        document.getElementById("humedad_valor").innerText = dist + " cm"
        document.getElementById("estado_valor").innerText = "Estado: " + estado
        document.getElementById("pwm_valor").innerText = "PWM: " + pwm

        // ====== LEDS DISTANCIA ======
        apagar(["hum_verde", "hum_amarillo", "hum_rojo"])

        if (estado === "CERCA") {
            document.getElementById("hum_rojo")?.classList.add("activo")
        } else if (estado === "MEDIO") {
            document.getElementById("hum_amarillo")?.classList.add("activo")
        } else if (estado === "LEJOS") {
            document.getElementById("hum_verde")?.classList.add("activo")
        }

        // ====== LEDS MOTOR ======
        apagar(["motor_alto", "motor_medio", "motor_bajo"])

        if (pwm === 255) {
            document.getElementById("motor_alto")?.classList.add("activo")
        } else if (pwm === 150) {
            document.getElementById("motor_medio")?.classList.add("activo")
        } else if (pwm === 0) {
            document.getElementById("motor_bajo")?.classList.add("activo")
        }

        // ====== GRÁFICAS ======
        distDatos.push(dist)
        pwmDatos.push(pwm)

        if (distDatos.length > 20) distDatos.shift()
        if (pwmDatos.length > 20) pwmDatos.shift()

        grafD.data.labels.push("")
        grafP.data.labels.push("")

        if (grafD.data.labels.length > 20) grafD.data.labels.shift()
        if (grafP.data.labels.length > 20) grafP.data.labels.shift()

        grafD.update()
        grafP.update()
    })
    .catch(err => {
        console.error("🔥 ERROR FETCH:", err)
    })
}


sistema()


setInterval(sistema, 2000)