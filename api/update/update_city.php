<?php
require "../auth_check.php";
require "../config.php";



$data = json_decode(file_get_contents("php://input"), true);

$id        = intval($data["id"] ?? 0);
$city_name = trim($data["city_name"] ?? "");
$judiciary = trim($data["Judiciary"] ?? "");

if ($id <= 0 || $city_name === "" || $judiciary === "") {
    echo json_encode(["success" => false, "message" => "Missing fields"]);
    exit;
}

$stmt = $conn->prepare(
    "UPDATE cities SET city_name = ?, Judiciary = ? WHERE id = ?"
);
$stmt->bind_param("ssi", $city_name, $judiciary, $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Updated"]);
} else {
    echo json_encode(["success" => false, "message" => "Update failed"]);
}

$stmt->close();
$conn->close();
