<?php
require "../auth_check.php";
require "../config.php";

header("Content-Type: application/json; charset=UTF-8");

$id = intval($_GET["id"] ?? 0);

if ($id <= 0) {
    echo json_encode(["success" => false, "message" => "Invalid ID"]);
    exit;
}

/* 1️⃣ military */
$militaryRes = $conn->query("SELECT * FROM military WHERE id = $id");
if (!$militaryRes || $militaryRes->num_rows === 0) {
    echo json_encode(["success" => false, "message" => "Not found"]);
    exit;
}

$military = $militaryRes->fetch_assoc();

/* 2️⃣ children */
$children = [];
$childRes = $conn->query("
    SELECT * FROM child 
    WHERE id_military = $id  
");

if ($childRes) {
    while ($row = $childRes->fetch_assoc()) {
        $children[] = $row;
    }
}

/* 3️⃣ cars */
$cars = [];
$carRes = $conn->query("
    SELECT * FROM car 
    WHERE id_military = $id 
");

if ($carRes) {
    while ($row = $carRes->fetch_assoc()) {
        $cars[] = $row;
    }
}

/* 4️⃣ response */
echo json_encode([
    "success" => true,
    "data" => array_merge($military, [
        "children" => $children,
        "cars" => $cars
    ])
]);
