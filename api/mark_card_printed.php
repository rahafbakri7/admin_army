<?php
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: *");

require "config.php";

$id = $_POST["id"] ?? 0;

if (!$id || intval($id) <= 0) {
    echo json_encode(["success" => false, "message" => "Invalid ID"]);
    exit;
}

$dateprintcard = date("Y-m-d H:i:s");
$printcard = 1;

$sql = "UPDATE military
        SET printcard = ?, dateprintcard = ?
        WHERE id = ?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("isi", $printcard, $dateprintcard, $id);

$stmt->execute();
$stmt->close();
$conn->close();

echo json_encode(["success" => true]);
?>
