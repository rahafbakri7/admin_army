<?php
require "../auth_check.php";

// CORS preflight
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

require "../config.php";

// Upload directory
$uploadDir = "../uploads/";
if (!file_exists($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

// Collect POST data
$data = $_POST;
// ✅ FORCE DEFAULT STATUS = 0 if not sent (or empty)
if (!isset($data["status"]) || trim($data["status"]) === "") {
    $data["status"] = 0;
}

// Decode children
$children = isset($_POST["children"]) ? json_decode($_POST["children"], true) : [];

// Decode cars
$cars = isset($_POST["cars"]) ? json_decode($_POST["cars"], true) : [];

/* =================================================
   REQUIRED FIELDS VALIDATION
================================================= */

// ---------- SECTION 1 (TEXT) ----------
$section1Required = [
    "affiliated_province",
    "affiliation_number",
    "military_affiliation_number",
    "retiremenet_number",
    "Circle",
    "commissariat",
    "Spend_the_registry_of_souls",
    "affiliation_date"
];

// ---------- SECTION 2 ----------
$section2Required = [
    "Name",
    "surname",
    "father_name",
    "mother_name",
    "sex",
    "date_of_birth",
    "place_of_birth",
    "souls_registry",
    "the_township_register_of_souls",
    "judicature",
    "Governorate",
    "blood_type"
];

// ---------- SECTION 5 ----------
$section5Required = [
    "Rank_at_the_end_of_service",
    "wire",
    "Jurisdiction"
];

// ---------- SECTION 8 ----------
$section8Required = [
    "date",
    "affiliation_place",
    "receiptnumber",
    "receiptdate",
    "fullname"
];

// Merge all required TEXT fields
$allRequired = array_merge(
    $section1Required,
    $section2Required,
    $section5Required,
    $section8Required
);

// Validate TEXT fields
foreach ($allRequired as $field) {
    if (!isset($_POST[$field]) || trim($_POST[$field]) === "") {
        echo json_encode([
            "success" => false,
            "message" => "Missing required field: $field"
        ]);
        exit;
    }
}

// ---------- SECTION 1 (PHOTOS REQUIRED) ----------
$section1PhotosRequired = [
    "photo",
    "photo_ekhraj_kayd",
    "photo_id_card",
    "photo_service_card"
];

foreach ($section1PhotosRequired as $img) {
    if (!isset($_FILES[$img]) || $_FILES[$img]["error"] !== UPLOAD_ERR_OK) {
        echo json_encode([
            "success" => false,
            "message" => "Missing required image: $img"
        ]);
        exit;
    }
}

/* =================================================
   IMAGE UPLOAD FUNCTION
================================================= */
function saveImage($field, $uploadDir)
{
    if (!isset($_FILES[$field])) return null;
    if ($_FILES[$field]["error"] !== UPLOAD_ERR_OK) return null;

    $ext = pathinfo($_FILES[$field]["name"], PATHINFO_EXTENSION);
    $newName = uniqid() . "." . $ext;
    $path = $uploadDir . $newName;

    move_uploaded_file($_FILES[$field]["tmp_name"], $path);
    return $newName;
}

// Save images
$data["photo"]              = saveImage("photo", $uploadDir);
$data["photo_ekhraj_kayd"]  = saveImage("photo_ekhraj_kayd", $uploadDir);
$data["photo_id_card"]      = saveImage("photo_id_card", $uploadDir);
$data["photo_service_card"] = saveImage("photo_service_card", $uploadDir);

/* =================================================
   INSERT MILITARY
================================================= */

// Fields EXACTLY matching DB
$fields = [
    "affiliation_number", "new_affiliation_number", "military_affiliation_number",
    "affiliation_date", "photo", "affiliated_province", "Circle", "commissariat",
    "Name", "surname", "father_name", "mother_name", "sex", "date_of_birth",
    "place_of_birth", "Governorate", "marital_status", "blood_type",
    "souls_registry", "the_township_register_of_souls", "Spend_the_registry_of_souls",
    "place_and_address_of_premanent_pens", "telephone", "land_line",
    "Rank_at_the_end_of_service", "wire", "Jurisdiction", "Service_start_date",
    "service_end_date", "Length_of_service", "Reason_for_termination_of_service",
    "current_administrative_situation", "current_work", "current_place_work",
    "current_phonenumber_work", "Favorite_job_after_service", "hobbies",
    "practice_language", "affiliation_place", "date", "health_status",
    "Relatives_on_the_shoulder", "social_situations", "value_of_the_shoulder",
    "income", "Deposit_of_the_bank", "name_of_the_bank", "Lawsuits",
    "number_wife", "number_child", "judicature", "province2", "judicature2",
    "city_name", "street_name", "status", "computer", "retiremenet_number",
    "name_emergency_person", "emergency_phone", "work_info", "person_who_filled",
    "email_address", "fullname", "photo_ekhraj_kayd", "photo_id_card",
    "photo_service_card", "receiptnumber", "receiptdate", "printcard",
    "dateofedit", "dateprintcard", "imageuser"
];

$columns = implode(", ", $fields);
$placeholders = implode(", ", array_fill(0, count($fields), "?"));

$sql = "INSERT INTO military ($columns) VALUES ($placeholders)";
$stmt = $conn->prepare($sql);

if (!$stmt) {
    echo json_encode(["success" => false, "message" => "Prepare error: " . $conn->error]);
    exit;
}

// Bind values
$values = [];
foreach ($fields as $f) {
    $values[] = isset($data[$f]) ? $data[$f] : null;
}

$types = str_repeat("s", count($values));
$stmt->bind_param($types, ...$values);

// Execute insert
if (!$stmt->execute()) {
    echo json_encode(["success" => false, "message" => $stmt->error]);
    exit;
}

$military_id = $stmt->insert_id;
$stmt->close();

/* =================================================
   INSERT CHILDREN
================================================= */
if (!empty($children)) {
    foreach ($children as $child) {
        $sqlChild = "INSERT INTO child (child_name, date_of_birth, wifename, id_military, gender)
                     VALUES (?, ?, ?, ?, ?)";
        $stmtChild = $conn->prepare($sqlChild);
        $stmtChild->bind_param(
            "sssis",
            $child["child_name"],
            $child["date_of_birth"],
            $child["wifename"],
            $military_id,
            $child["gender"]
        );
        $stmtChild->execute();
        $stmtChild->close();
    }
}

/* =================================================
   INSERT CARS
================================================= */
if (!empty($cars)) {
    foreach ($cars as $car) {
        $carColor = $car["car_color"] ?? ($car["color"] ?? "");

        $sqlCar = "INSERT INTO car (car_type, car_number, color, id_military)
                   VALUES (?, ?, ?, ?)";
        $stmtCar = $conn->prepare($sqlCar);
        $stmtCar->bind_param(
            "sssi",
            $car["car_type"],
            $car["car_number"],
            $carColor,
            $military_id
        );
        $stmtCar->execute();
        $stmtCar->close();
    }
}

/* =================================================
   RESPONSE
================================================= */
echo json_encode([
    "success" => true,
    "message" => "Military record + children + cars saved successfully",
    "id" => $military_id
]);

$conn->close();
?>
