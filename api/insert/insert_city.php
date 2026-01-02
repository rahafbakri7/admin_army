<?php
require "../auth_check.php";
require "../config.php";



$data = json_decode(file_get_contents("php://input"), true);

$city_name = trim($data["city_name"] ?? "");
$judiciary = trim($data["Judiciary"] ?? "");

if ($city_name === "" || $judiciary === "") {
    echo json_encode(["success" => false, "message" => "Missing fields"]);
    exit;
}

$stmt = $conn->prepare(
    "INSERT INTO cities (city_name, Judiciary, isdeleted) VALUES (?, ?, 0)"
);
$stmt->bind_param("ss", $city_name, $judiciary);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Inserted"]);
} else {
    echo json_encode(["success" => false, "message" => "Insert failed"]);
}

$stmt->close();
$conn->close();
