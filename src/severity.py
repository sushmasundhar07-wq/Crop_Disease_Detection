
import cv2
import numpy as np


# MVP severity thresholds.
# These are illustrative thresholds, not scientifically validated
# disease severity measurements.
MILD_THRESHOLD = 10.0
MODERATE_THRESHOLD = 30.0


def estimate_severity(image):
    """
    Estimate visible disease severity from a leaf image.

    Args:
        image: PIL Image or image-compatible array in RGB format.

    Returns:
        tuple:
            severity_label: Mild / Moderate / Severe / Unknown
            affected_area: Estimated percentage of affected pixels
    """

    if image is None:
        return "Unknown", 0.0

    try:
        # Convert input image into a NumPy array.
        image_array = np.array(image)

        if image_array.size == 0:
            return "Unknown", 0.0

        # Handle grayscale images.
        if image_array.ndim == 2:
            image_array = cv2.cvtColor(
                image_array,
                cv2.COLOR_GRAY2RGB
            )

        # Handle images with one channel.
        elif image_array.ndim == 3 and image_array.shape[2] == 1:
            image_array = cv2.cvtColor(
                image_array,
                cv2.COLOR_GRAY2RGB
            )

        # Handle RGBA images.
        elif image_array.ndim == 3 and image_array.shape[2] == 4:
            image_array = cv2.cvtColor(
                image_array,
                cv2.COLOR_RGBA2RGB
            )

        # Validate image dimensions.
        if (
            image_array.ndim != 3
            or image_array.shape[2] != 3
        ):
            return "Unknown", 0.0

        # Ensure OpenCV receives a valid 8-bit image.
        if image_array.dtype != np.uint8:
            image_array = np.clip(
                image_array,
                0,
                255
            ).astype(np.uint8)

        # Convert RGB image to HSV.
        hsv = cv2.cvtColor(
            image_array,
            cv2.COLOR_RGB2HSV
        )

        # Detect approximate yellowish and brownish regions.
        lower_disease = np.array(
            [10, 40, 20],
            dtype=np.uint8
        )

        upper_disease = np.array(
            [45, 255, 220],
            dtype=np.uint8
        )

        disease_mask = cv2.inRange(
            hsv,
            lower_disease,
            upper_disease
        )

        # Remove small noise.
        kernel = np.ones(
            (5, 5),
            dtype=np.uint8
        )

        disease_mask = cv2.morphologyEx(
            disease_mask,
            cv2.MORPH_OPEN,
            kernel
        )

        # Fill small gaps in detected regions.
        disease_mask = cv2.morphologyEx(
            disease_mask,
            cv2.MORPH_CLOSE,
            kernel
        )

        # Calculate affected pixel percentage.
        affected_pixels = np.count_nonzero(
            disease_mask
        )

        total_pixels = (
            disease_mask.shape[0]
            * disease_mask.shape[1]
        )

        if total_pixels == 0:
            return "Unknown", 0.0

        affected_area = (
            affected_pixels / total_pixels
        ) * 100.0

        affected_area = float(
            np.clip(
                affected_area,
                0.0,
                100.0
            )
        )

        # Assign an illustrative severity category.
        if affected_area < MILD_THRESHOLD:
            severity = "Mild"

        elif affected_area < MODERATE_THRESHOLD:
            severity = "Moderate"

        else:
            severity = "Severe"

        return severity, round(
            affected_area,
            2
        )

    except (ValueError, TypeError, cv2.error):
        return "Unknown", 0.0
