<?php 
require "../auth_check.php";
require "../config.php";

$id = intval($_GET['id']);

$military = $conn->query("SELECT * FROM military WHERE id=$id")->fetch_assoc();
$children = $conn->query("SELECT * FROM child WHERE id_military=$id");
$cars = $conn->query("SELECT * FROM car WHERE id_military=$id");

$data_children = [];
while($row = $children->fetch_assoc()) $data_children[] = $row;

$data_cars = [];
while($row = $cars->fetch_assoc()) $data_cars[] = $row;

echo json_encode([
  "success" => true,
  "military" => $military,
  "children" => $data_children,
  "cars" => $data_cars
]);
