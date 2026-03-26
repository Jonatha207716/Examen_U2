#define TRIG 9
#define ECHO 8

#define IN1 5
#define IN2 6
#define ENA 10

long duracion;
int distancia;

void setup() {
  Serial.begin(9600);

  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);

  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(ENA, OUTPUT);
}

void loop() {

  // === MEDIR DISTANCIA ===
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);

  duracion = pulseIn(ECHO, HIGH);
  distancia = duracion * 0.034 / 2;

  int pwm = 0;
  String estado = "";

  // === LÓGICA ===
  if (distancia > 0 && distancia < 10) {
    pwm = 255;
    estado = "CERCA";
  } 
  else if (distancia >= 10 && distancia <= 25) {
    pwm = 150;
    estado = "MEDIO";
  } 
  else {
    pwm = 0;
    estado = "LEJOS";
  }

  // === MOTOR ===
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  analogWrite(ENA, pwm);

  
  Serial.print("{\"distancia\":");
  Serial.print(distancia);
  Serial.print(",\"estado\":\"");
  Serial.print(estado);
  Serial.print("\",\"pwm\":");
  Serial.print(pwm);
  Serial.println("}");

  delay(1000);
}