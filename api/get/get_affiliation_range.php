<?php
require "../auth_check.php";
require "../config.php";

header('Content-Type: application/json');

if (!isset($_GET['province']) || empty($_GET['province'])) {
    echo json_encode(["min" => 0, "max" => 0]);
    exit;
}

$province = trim($_GET['province']);

// Use prepared statement to prevent SQL injection
$stmt = $conn->prepare("SELECT fromNb, toNb FROM governorate WHERE Governorate = ? AND isdeleted = 0 LIMIT 1");
$stmt->bind_param("s", $province);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $row = $result->fetch_assoc();
    $min = intval($row['fromNb']);
    $max = intval($row['toNb']);
    echo json_encode(["min" => $min, "max" => $max]);
} else {
    echo json_encode(["min" => 0, "max" => 0]);
}

$stmt->close();
$conn->close();