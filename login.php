<?php
session_start();
include 'db.php';

$username = $_POST['username'];
$password = $_POST['password'];

$sql = "SELECT * FROM usuarios WHERE username = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("s", $username);
$stmt->execute();
$result = $stmt->get_result();
$hashed = hash('sha256', $password);
if ($row = $result->fetch_assoc()) {
  if ($hashed === $row['password']) {

    $_SESSION['username'] = $username;
    header("Location: welcome.php");
  } else {
    echo "Contraseña incorrecta.";
  }
} else {
  echo "Usuario no encontrado.";
}
?>