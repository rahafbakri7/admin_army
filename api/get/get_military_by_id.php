<?php
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");

// INCLUDE DATABASE CONNECTION
require "../config.php";

// CHECK IF ID EXISTS
if (!isset($_GET['id'])) {
    echo json_encode([
        "success" => false,
        "message" => "ID is missing"
    ]);
    exit;
}

$id = intval($_GET['id']);

// FETCH SINGLE MILITARY RECORD
$query = "SELECT * FROM military WHERE id = $id LIMIT 1";
$result = mysqli_query($conn, $query);

if (!$result) {
    echo json_encode([
        "success" => false,
        "message" => "Database error",
        "error" => mysqli_error($conn)
    ]);
    exit;
}

$data = mysqli_fetch_assoc($result);

// CHECK IF NO RECORD FOUND
if (!$data) {
    echo json_encode([
        "success" => false,
        "message" => "Record not found"
    ]);
    exit;
}

// SUCCESS RESPONSE
echo json_encode([
    "success" => true,
    "data" => $data
]);
?>
