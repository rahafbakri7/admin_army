<?php
$host = "localhost";
$user = "root";
$pass = "";
$db   = "admin_panel";

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    http_response_code(500);
    die("Database connection failed");
}
