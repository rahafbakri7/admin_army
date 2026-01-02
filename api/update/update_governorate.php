<?php
require "../auth_check.php";
require "../config.php";

// Read JSON input
$data = json_decode(file_get_contents("php://input"), true);

$id   = $data["id"] ?? null;
$gov  = $data["Governorate"] ?? null;
$from = $data["fromNb"] ?? null;
$to   = $data["toNb"] ?? null;

if (!$id || !$gov || !$from || !$to) {
    echo json_encode(["success" => false, "message" => "Missing fields"]);
    exit;
}

$stmt = $conn->prepare("UPDATE governorate SET Governorate=?, fromNb=?, toNb=? WHERE id=?");
$stmt->bind_param("sssi", $gov, $from, $to, $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Updated"]);
} else {
    echo json_encode(["success" => false, "message" => "Update Failed"]);
}
